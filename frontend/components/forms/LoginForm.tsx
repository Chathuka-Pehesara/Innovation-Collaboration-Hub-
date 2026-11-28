'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { getFingerprint } from '@/lib/security/fingerprint';
import { solvePow, sha256Sync } from '@/lib/security/pow';
import { ShieldCheck, Shield, Monitor, Globe, Check, Lock } from 'lucide-react';

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verified = searchParams.get('verified') === 'true';
  const errorParam = searchParams.get('error');
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);
  const [website, setWebsite] = useState('');

  // 🛡️ Live Security Visualization dashboard state
  const [fingerprintHash, setFingerprintHash] = useState('Computing...');
  const [fingerprintSolved, setFingerprintSolved] = useState(false);
  const [browserInfo, setBrowserInfo] = useState('Detecting...');
  const [osInfo, setOsInfo] = useState('Detecting...');
  const [resolutionInfo, setResolutionInfo] = useState('Detecting...');
  const [powStatus, setPowStatus] = useState<'idle' | 'solving' | 'solved'>('idle');
  const [powTime, setPowTime] = useState<number | null>(null);
  const [powNonceVal, setPowNonceVal] = useState<string | null>(null);
  const [savedSolution, setSavedSolution] = useState<{ powNonce: string, powTimestamp: number } | null>(null);
  const [powLiveNonce, setPowLiveNonce] = useState<number>(0);
  const [powLiveHash, setPowLiveHash] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const getDeviceData = async () => {
        try {
          const fp = await getFingerprint();
          setFingerprintHash(fp);
          setFingerprintSolved(true);

          const ua = navigator.userAgent;
          let os = 'Linux';
          if (ua.indexOf('Win') !== -1) os = 'Windows';
          else if (ua.indexOf('Mac') !== -1) os = 'MacOS';
          else if (ua.indexOf('Linux') !== -1) os = 'Linux';
          else if (ua.indexOf('Android') !== -1) os = 'Android';
          else if (ua.indexOf('like Mac') !== -1) os = 'iOS';
          setOsInfo(os);

          let browser = 'Chrome';
          if (ua.indexOf('Firefox') !== -1) browser = 'Firefox';
          else if (ua.indexOf('Chrome') !== -1) browser = 'Chrome';
          else if (ua.indexOf('Safari') !== -1 && ua.indexOf('Chrome') === -1) browser = 'Safari';
          else if (ua.indexOf('Edge') !== -1) browser = 'Edge';
          setBrowserInfo(browser);

          setResolutionInfo(`${window.screen.width}x${window.screen.height}`);
        } catch (err) {
          console.error(err);
        }
      };
      getDeviceData();
    }
  }, []);

  // Async chunked PoW solver — yields to browser every CHUNK_SIZE iterations
  // so React can re-render the live nonce/hash display
  const solveAsync = (emailVal: string): Promise<{ powNonce: string; powTimestamp: number; elapsed: number }> =>
    new Promise((resolve, reject) => {
      const CHUNK = 2000;
      const powTimestamp = Date.now();
      const emailLower = emailVal.toLowerCase();
      const startTime = performance.now();
      let nonce = 0;

      function runChunk() {
        const end = nonce + CHUNK;
        while (nonce < end) {
          const data = emailLower + powTimestamp.toString() + nonce.toString();
          const hash = sha256Sync(data);
          if (hash.startsWith('0000')) {
            const elapsed = Math.round(performance.now() - startTime);
            setPowLiveNonce(nonce);
            setPowLiveHash(hash);
            resolve({ powNonce: nonce.toString(), powTimestamp, elapsed });
            return;
          }
          nonce++;
        }
        // Update live display, then yield back to the browser
        setPowLiveNonce(nonce);
        setPowLiveHash(sha256Sync(emailLower + powTimestamp.toString() + (nonce - 1).toString()).slice(0, 16) + '...');
        requestAnimationFrame(runChunk);
      }

      requestAnimationFrame(runChunk);
    });

  const triggerPow = async (emailVal: string) => {
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) || powStatus === 'solved' || powStatus === 'solving') {
      return;
    }
    setPowStatus('solving');
    setPowLiveNonce(0);
    setPowLiveHash('');
    try {
      const result = await solveAsync(emailVal);
      setPowTime(result.elapsed);
      setPowNonceVal(result.powNonce);
      setPowStatus('solved');
      setSavedSolution({ powNonce: result.powNonce, powTimestamp: result.powTimestamp });
    } catch {
      setPowStatus('idle');
    }
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    if (!email) errors.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setVerificationUrl(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const fingerprint = await getFingerprint();

      let solution = savedSolution;
      if (!solution) {
        setPowStatus('solving');
        const start = performance.now();
        solution = solvePow(email);
        const end = performance.now();
        setPowTime(Math.round(end - start));
        setPowNonceVal(solution.powNonce);
        setPowStatus('solved');
        setSavedSolution(solution);
      }

      const { data } = await api.post('/auth/login', {
        email,
        password,
        fingerprint,
        powNonce: solution.powNonce,
        powTimestamp: solution.powTimestamp,
        website,
      });
      setAuth(data.user, data.accessToken);
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      const code = err.response?.data?.code;
      const respData = err.response?.data;
      if (respData?.code === 'EMAIL_NOT_VERIFIED') {
        setServerError('Please verify your email address before signing in.');
        if (respData.verificationUrl) {
          setVerificationUrl(respData.verificationUrl);
        }
      } else if (code === 'POW_FAILED' || code === 'POW_MISSING' || code === 'HONEYPOT_TRIGGERED') {
        setServerError('Verification failed. Automated activity detected.');
      } else {
        setServerError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Staggered entry animation containers
  const formVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 180, damping: 20 }
    }
  };

  return (
    <motion.form
      variants={formVariants}
      initial="hidden"
      animate="show"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      {/* Verification alerts */}
      {verified && (
        <motion.div variants={itemVariants} className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
          <svg className="w-4 h-4 text-green-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <p className="text-green-800 text-xs font-semibold">Email verified successfully! You can now log in.</p>
        </motion.div>
      )}

      {errorParam === 'invalid_verification_token' && (
        <motion.div variants={itemVariants} className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
          <svg className="w-4 h-4 text-red-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-800 text-xs font-semibold">The verification link is invalid or has expired.</p>
        </motion.div>
      )}

      {/* Honeypot field (invisible to users, filled by automated bot scanners) */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="new-password"
        style={{ display: 'none', position: 'absolute', left: '-9999px' }}
      />

      {/* Email */}
      <motion.div variants={itemVariants}>
        <label htmlFor="email" className="block text-sm font-semibold text-amber-950 mb-1">
          Email address
        </label>
        <div className="relative">
          <motion.input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
            onBlur={(e) => triggerPow(e.target.value)}
            placeholder="you@opms.edu"
            whileFocus={{
              scale: 1.01,
              boxShadow: "0 10px 20px -5px rgba(112, 34, 36, 0.08)",
            }}
            transition={{ type: 'spring', stiffness: 250, damping: 20 }}
            className={`w-full px-4 py-2.5 bg-white border rounded-xl text-amber-950 placeholder-amber-900/35 shadow-sm
                        focus:outline-none focus:ring-2 focus:ring-[#702224]/15 focus:border-[#702224] text-sm transition-all duration-200
                        ${fieldErrors.email ? 'border-red-500' : 'border-amber-900/15'}`}
          />
        </div>
        {fieldErrors.email && <p className="text-red-600 text-xs mt-1 font-medium">{fieldErrors.email}</p>}
      </motion.div>

      {/* Password */}
      <motion.div variants={itemVariants}>
        <div className="flex justify-between items-center mb-1">
          <label htmlFor="password" className="block text-sm font-semibold text-amber-950">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs text-amber-900 hover:text-[#702224] transition-colors font-semibold">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <motion.input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
            placeholder="••••••••"
            whileFocus={{
              scale: 1.01,
              boxShadow: "0 10px 20px -5px rgba(112, 34, 36, 0.08)",
            }}
            transition={{ type: 'spring', stiffness: 250, damping: 20 }}
            className={`w-full px-4 py-2.5 pr-10 bg-white border rounded-xl text-amber-950 placeholder-amber-900/35 shadow-sm
                        focus:outline-none focus:ring-2 focus:ring-[#702224]/15 focus:border-[#702224] text-sm transition-all duration-200
                        ${fieldErrors.password ? 'border-red-500' : 'border-amber-900/15'}`}
          />

          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-900/40 hover:text-amber-950 transition-colors z-10"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>
        {fieldErrors.password && <p className="text-red-600 text-xs mt-1 font-medium">{fieldErrors.password}</p>}
      </motion.div>

      {/* Server error */}
      {serverError && (
        <motion.div variants={itemVariants} className="flex flex-col gap-2.5 p-3 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-red-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-800 text-xs font-semibold">{serverError}</p>
          </div>
          {verificationUrl && (
            <div className="pl-6">
              <a
                href={verificationUrl}
                className="inline-block text-xs font-bold bg-[#702224] hover:bg-[#5C1A1C] text-white px-3 py-1.5 rounded-lg transition-colors shadow-md"
              >
                Verify Account Now (Dev Option)
              </a>
            </div>
          )}
        </motion.div>
      )}

      {/* Submit Button */}
      <motion.button
        variants={itemVariants}
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-2.5 px-4 bg-[#702224] hover:bg-[#5C1A1C] disabled:opacity-50 disabled:cursor-not-allowed
                   text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-red-950/10 flex items-center justify-center gap-2 active:scale-[0.97]"
      >
        {loading && (
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {loading ? 'Signing in...' : 'Login'}
      </motion.button>

      {/* Divider */}
      <motion.div variants={itemVariants} className="relative flex py-1 items-center">
        <div className="flex-grow border-t border-amber-900/10 dark:border-white/10"></div>
        <span className="flex-shrink mx-4 text-2xs text-amber-900/40 dark:text-white/40 font-bold uppercase tracking-wider">Or</span>
        <div className="flex-grow border-t border-amber-900/10 dark:border-white/10"></div>
      </motion.div>

      {/* Google Button */}
      <motion.div variants={itemVariants} className="relative group rounded-xl">
        {/* Theme-colored hover glowing border background */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl blur-md z-0" />

        <motion.a
          href={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}/api/auth/google`}
          whileHover={{
            scale: 1.025,
            boxShadow: "0 8px 24px -8px rgba(245, 158, 11, 0.25)"
          }}
          whileTap={{ scale: 0.98 }}
          className="relative z-10 flex items-center justify-center gap-3 w-full py-3 px-4 bg-white/70 dark:bg-white/5 backdrop-blur-md border border-amber-900/10 dark:border-white/10 text-amber-950 dark:text-white font-bold rounded-xl text-sm transition-all duration-300 cursor-pointer overflow-hidden"
        >
          {/* Shimmer Effect */}
          <motion.div
            className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-500/15 dark:via-white/10 to-transparent z-0"
            animate={{
              x: ["0%", "200%"],
            }}
            transition={{
              repeat: Infinity,
              repeatType: "loop",
              duration: 2.5,
              ease: "linear",
            }}
          />

          {/* Icon Container with hover wiggle animation */}
          <motion.div
            className="relative shrink-0 flex items-center justify-center z-10"
            whileHover={{ rotate: [0, -10, 10, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
          </motion.div>

          <span className="relative z-10 select-none group-hover:text-[#702224] dark:group-hover:text-amber-200 transition-colors duration-300">
            Continue with Google
          </span>
        </motion.a>
      </motion.div>

      {/* 🛡️ Carbon Security Telemetry Strip */}
      <motion.div
        variants={itemVariants}
        className="mt-4 p-3.5 rounded-lg border border-neutral-300/80 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/80 backdrop-blur-md relative overflow-hidden"
      >
        {powStatus === 'solving' && (
          <div className="absolute inset-0 bg-neutral-500/5 mix-blend-overlay animate-pulse" />
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-40 ${powStatus === 'solved' ? 'bg-emerald-600' : 'bg-amber-600'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${powStatus === 'solved' ? 'bg-emerald-600 ring-2 ring-emerald-500/20' : 'bg-amber-600 ring-2 ring-amber-500/20'}`}></span>
            </span>
            <span className="font-mono text-[10px] font-semibold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">Security Layer</span>
          </div>

          {powStatus === 'idle' && (
            <span className="flex items-center gap-1.5 font-mono text-[9px] font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider bg-neutral-200/60 dark:bg-neutral-800/80 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700">
              Awaiting Input
              <span className="flex gap-0.5 ml-1">
                <span className="w-1 h-1 bg-neutral-500 rounded-full animate-bounce"></span>
                <span className="w-1 h-1 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '100ms' }}></span>
                <span className="w-1 h-1 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></span>
              </span>
            </span>
          )}

          {powStatus === 'solving' && (
            <span className="flex items-center gap-1.5 font-mono text-[9px] font-medium text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 uppercase tracking-wide">
              <svg className="w-2.5 h-2.5 animate-spin text-amber-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Computing Hash
            </span>
          )}

          {powStatus === 'solved' && (
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-medium text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/40 uppercase tracking-wide">
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              Verified ({powTime}ms)
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 relative z-10">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-neutral-300/80 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 shadow-2xs transition-colors hover:border-neutral-400">
            <Lock className="w-3 h-3 text-neutral-500 shrink-0" />
            <span className="text-[10px] font-mono font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-[80px]">
              {fingerprintSolved ? fingerprintHash.slice(0, 15) : '—'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-neutral-300/80 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 shadow-2xs transition-colors hover:border-neutral-400">
            <Monitor className="w-3 h-3 text-neutral-500 shrink-0" />
            <span className="text-[10px] font-mono font-medium text-neutral-700 dark:text-neutral-300">{osInfo === 'Detecting...' ? '—' : osInfo}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded border border-neutral-300/80 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 shadow-2xs transition-colors hover:border-neutral-400">
            <Globe className="w-3 h-3 text-neutral-500 shrink-0" />
            <span className="text-[10px] font-mono font-medium text-neutral-700 dark:text-neutral-300">{browserInfo === 'Detecting...' ? '—' : browserInfo}</span>
          </div>

          <div className={`flex items-center gap-1.5 px-2 py-1 rounded border shadow-2xs transition-colors duration-300 ${powStatus === 'solved' ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-600/30 text-emerald-800 dark:text-emerald-300' : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400'}`}>
            <Shield className={`w-3 h-3 shrink-0 ${powStatus === 'solved' ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-500'}`} />
            <span className="text-[10px] font-mono font-medium uppercase tracking-wider">Trap Active</span>
          </div>
        </div>

        {/* Dynamic Proof-of-Work Hashing Visualizer Base Module */}
        {powStatus === 'solving' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 w-full bg-neutral-950 rounded p-2.5 overflow-hidden flex flex-col gap-1.5 border border-neutral-800"
          >
            <div className="flex justify-between items-center text-[8px] font-mono font-medium uppercase tracking-wider text-neutral-400">
              <span>SHA-256 Brute-Force</span>
              <span>Target: 0000...</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] text-neutral-200 truncate bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded min-w-0">
                {powLiveHash || 'Initializing Crypto Context...'}
              </span>
              <span className="font-mono text-[9px] text-neutral-300 ml-auto bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded shrink-0">
                Nonce: <span className="text-neutral-100 font-semibold">{powLiveNonce.toLocaleString()}</span>
              </span>
            </div>
          </motion.div>
        )}

        {/* Resolved Module */}
        {powStatus === 'solved' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 w-full bg-white/90 dark:bg-neutral-900/90 rounded p-2 overflow-hidden flex items-center justify-between gap-2 border border-neutral-300/80 dark:border-neutral-700"
          >
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300 pl-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
              PoW Validated
            </span>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
              nonce: #{powNonceVal}
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.form>
  );
}

export default LoginForm;
