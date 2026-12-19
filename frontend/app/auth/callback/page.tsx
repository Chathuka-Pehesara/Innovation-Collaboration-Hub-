'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import { motion, AnimatePresence } from 'framer-motion';

function AuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  
  const [showTransition, setShowTransition] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [targetPath, setTargetPath] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (showTransition && videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 1.0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          // Autoplay with sound was blocked. Fallback to muted playback so it doesn't freeze.
          if (videoRef.current) {
            videoRef.current.muted = true;
            videoRef.current.play().catch(e => console.error("Video play failed:", e));
          }
        });
      }
    }
  }, [showTransition]);

  useEffect(() => {
    // Only run this logic once
    if (handledRef.current || showTransition) return;

    const token = searchParams.get('token');
    const userStr = searchParams.get('user');
    const isNew = searchParams.get('new') === 'true';

    if (token && userStr) {
      handledRef.current = true;
      try {
        let user;
        try {
          user = JSON.parse(userStr);
        } catch {
          user = JSON.parse(decodeURIComponent(userStr));
        }

        setAuth(user, token);

        // Strip sensitive OAuth token from browser history/address bar after reading it
        if (typeof window !== 'undefined' && window.location.search) {
          window.history.replaceState({}, '', '/auth/callback');
        }

        let path = '/dashboard';
        if (isNew || !user.specialization) {
          // Redirect first-time users to Settings to pick their specialization
          path = '/settings?onboarding=true';
        }
        
        setTargetPath(path);
        setShowTransition(true);
        router.prefetch(path);
        
        // Smoothly transition to target path after GIF intro animation (> 5s)
        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            router.push(path);
          }, 700);
        }, 5600);
      } catch (err) {
        console.error('Error parsing OAuth user payload', err);
        window.location.replace('/login?error=oauth_parse_error');
      }
    } else {
      window.location.replace('/login?error=oauth_missing_parameters');
    }
  }, [searchParams, setAuth, router, showTransition, isFadingOut]);

  return (
    <>
    <div className="min-h-screen bg-transparent flex flex-col items-center justify-center p-6">
      <div className="flex flex-col items-center gap-4 max-w-sm text-center">
        {/* Elegant spinner */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-600/10 border-t-indigo-600 animate-spin" />
          <div className="absolute w-6 h-6 rounded-full bg-indigo-600/5 animate-pulse" />
        </div>
        <div>
          <h3 className="text-textPrimary font-bold text-lg tracking-tight">Authenticating account...</h3>
          <p className="text-textSecondary text-xs mt-1">Please wait while we set up your secure session...</p>
        </div>
      </div>
    </div>
    
    <AnimatePresence>
      {showTransition && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFadingOut ? 0 : 1 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6"
        >
          {/* Centered transparent intro_lion GIF */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex flex-col items-center w-full max-w-sm"
          >
            <img
              src="/gif/intro_lion.gif"
              alt="Co Hub Intro"
              className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
              style={{
                maskImage: 'radial-gradient(ellipse 50% 50% at center, black 62%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at center, black 62%, transparent 100%)',
              }}
            />

            {/* Creative, professional progress bar (5.4s) */}
            <div className="mt-8 w-full max-w-[280px]">
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 5.4, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full overflow-hidden rounded-full bg-[#0B1F44]"
                >
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 1.25, ease: 'linear', repeat: Infinity }}
                    className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(59,130,246,0.75),transparent)]"
                  />
                </motion.div>
              </div>
              <div className="mt-3 text-center">
                <motion.span
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500"
                >
                  Loading
                </motion.span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-transparent flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-600/10 border-t-indigo-600 animate-spin" />
      </div>
    }>
      <AuthCallbackHandler />
    </Suspense>
  );
}
