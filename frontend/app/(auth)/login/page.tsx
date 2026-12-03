'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LoginForm } from '@/components/forms/LoginForm';

export default function LoginPage() {
  return (
    <div className="w-full py-4 fade-in-up auth-page">
      {/* Top Prompt */}
      <div className="flex justify-end items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
        <span>New here?</span>
        <Link
          href="/register"
          className="no-underline inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#0B1F44] transition-colors"
        >
          Create Account
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#0B1F44] font-display tracking-tight">
          Welcome Back!
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Sign in to continue your journey with Co Hub.
        </p>
      </div>

      {/* Form */}
      <Suspense fallback={<div className="text-slate-500 text-sm text-center py-6">Loading form...</div>}>
        <LoginForm />
      </Suspense>

      {/* Terms Footer */}
      <p className="text-center text-xs text-slate-500 mt-6">
        By signing in, you agree to our{' '}
        <Link href="#" className="text-[#2563EB] hover:text-[#0B1F44] underline underline-offset-2">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="#" className="text-[#2563EB] hover:text-[#0B1F44] underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
