'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';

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
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [verificationUrl, setVerificationUrl] = useState<string | null>(null);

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
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.accessToken);
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      const respData = err.response?.data;
      if (respData?.code === 'EMAIL_NOT_VERIFIED') {
        setServerError('Please verify your email address before signing in.');
        if (respData.verificationUrl) {
          setVerificationUrl(respData.verificationUrl);
        }
      } else {
        setServerError(msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    (process.env.NEXT_PUBLIC_API_URL
      ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, '')
      : '') ||
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    'http://localhost:5000';

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      {/* Email / Google Segmented Switcher */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0B1F44] text-white text-sm font-semibold shadow-sm">
          <Mail size={16} strokeWidth={2} />
          <span>Email</span>
        </div>
        <a
          href={`${backendUrl}/api/auth/google`}
          className="no-underline flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-[#0B1F44] text-sm font-semibold shadow-2xs transition-all"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          <span>Google</span>
        </a>
      </div>

      {/* Status Alerts */}
      {verified && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
          Email verified successfully! You can now sign in.
        </div>
      )}

      {errorParam && errorParam !== 'invalid_verification_token' && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs font-semibold">
          {errorParam === 'session_expired'
            ? 'Your session expired. Please sign in again.'
            : errorParam === 'invalid_oauth_state'
            ? 'OAuth security check failed. Please try signing in again.'
            : errorParam === 'no_email'
            ? 'No email address was returned by the OAuth provider.'
            : errorParam === 'google_oauth_not_configured'
            ? 'Google OAuth is not configured on the server.'
            : 'Sign in failed. Please try again.'}
        </div>
      )}

      {errorParam === 'invalid_verification_token' && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs font-semibold">
          The verification link is invalid or has expired.
        </div>
      )}

      {/* Email Input */}
      <div>
        <div className="relative">
          <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
            placeholder="Enter your email address"
            className={`w-full pl-11 pr-4 py-3 bg-white border rounded-full text-sm text-[#0B1F44] placeholder-slate-400 shadow-2xs
                        focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all
                        ${fieldErrors.email ? 'border-red-500' : 'border-slate-200'}`}
          />
        </div>
        {fieldErrors.email && <p className="text-red-600 text-xs mt-1.5 pl-3 font-medium">{fieldErrors.email}</p>}
      </div>

      {/* Password Input */}
      <div>
        <div className="relative">
          <Lock size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
            placeholder="Enter your password"
            className={`w-full pl-11 pr-11 py-3 bg-white border rounded-full text-sm text-[#0B1F44] placeholder-slate-400 shadow-2xs
                        focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all
                        ${fieldErrors.password ? 'border-red-500' : 'border-slate-200'}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1F44] transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {fieldErrors.password && <p className="text-red-600 text-xs mt-1.5 pl-3 font-medium">{fieldErrors.password}</p>}
      </div>

      {/* Remember me & Forgot Password */}
      <div className="flex items-center justify-between text-xs px-1">
        <label className="inline-flex items-center gap-2 text-slate-600 font-medium cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#0B1F44] focus:ring-[#2563EB]"
          />
          <span>Remember me</span>
        </label>
        <Link
          href="/forgot-password"
          className="no-underline font-semibold text-[#2563EB] hover:text-[#0B1F44] transition-colors"
        >
          Forgot password?
        </Link>
      </div>

      {/* Server Error */}
      {serverError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-2">
          <p className="text-red-800 text-xs font-semibold">{serverError}</p>
          {verificationUrl && (
            <a
              href={verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-[#2563EB] underline"
            >
              Verify Email Now
            </a>
          )}
        </div>
      )}

      {/* Sign In Submit Button */}
      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full py-3 px-5 rounded-full bg-[#0B1F44] hover:bg-[#16336B] disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-[#0B1F44]/15 flex items-center justify-center gap-2 transition-all"
      >
        <span>{loading ? 'Signing in...' : 'Sign In'}</span>
        {!loading && <ArrowRight size={16} />}
      </motion.button>

      {/* Divider */}
      <div className="relative flex py-1 items-center">
        <div className="flex-grow border-t border-slate-200" />
        <span className="flex-shrink mx-4 text-xs text-slate-400 font-medium">or</span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      {/* Continue with GitHub */}
      <a
        href={`${backendUrl}/api/auth/github`}
        className="no-underline flex items-center justify-center gap-2.5 w-full py-3 px-5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 hover:border-[#0B1F44] text-[#0B1F44] font-semibold text-sm transition-all shadow-2xs"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
        <span>Continue with GitHub</span>
      </a>
    </motion.form>
  );
}

export default LoginForm;
