'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RegisterForm } from '@/components/forms/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="w-full py-4 fade-in-up auth-page">
      {/* Top Prompt */}
      <div className="flex justify-end items-center gap-1.5 text-xs font-medium text-slate-500 mb-5">
        <span>Already have an account?</span>
        <Link
          href="/login"
          className="no-underline inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#0B1F44] transition-colors"
        >
          Sign In
          <ArrowRight size={13} />
        </Link>
      </div>

      {/* Heading */}
      <div className="mb-5">
        <h1 className="text-3xl font-extrabold text-[#0B1F44] font-display tracking-tight">
          Create Account
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Join innovators across every specialization on Co Hub.
        </p>
      </div>

      {/* Form */}
      <RegisterForm />

      {/* Terms Footer */}
      <p className="text-center text-xs text-slate-500 mt-5">
        By creating an account, you agree to collaborate responsibly within the Co Hub community.
      </p>
    </div>
  );
}
