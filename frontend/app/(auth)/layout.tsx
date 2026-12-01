'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import Logo from '@/components/ui/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]">
      {/* Left Brand Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#081632] flex-col justify-between p-12 text-white">
        {/* Background Campus Illustration */}
        <Image
          src="/auth-bg.jpg"
          alt="Co Hub campus collaboration"
          fill
          priority
          sizes="50vw"
          className="object-cover object-bottom opacity-90"
        />

        {/* Deep Navy Gradient Overlay for crisp text contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(160deg, rgba(8, 22, 50, 0.94) 0%, rgba(11, 31, 68, 0.78) 45%, rgba(8, 22, 50, 0.25) 100%)',
          }}
        />

        {/* Top Content: Co Hub Logo + Headline */}
        <div className="relative z-10 max-w-lg space-y-8 pt-2">
          <Link href="/" className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity">
            <Logo size={42} animate={false} className="rounded-xl overflow-hidden shadow-sm" />
            <span className="text-2xl font-extrabold tracking-tight !text-white font-display">
              Co Hub
            </span>
          </Link>

          <div className="space-y-4">
            <h1 className="text-4xl xl:text-[2.85rem] font-extrabold tracking-tight !text-white leading-[1.12] font-display">
              Where Big Ideas
              <br />
              Find Their Perfect
              <br />
              <span className="relative inline-block text-[#3B82F6]">
                Teams
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 text-[#3B82F6]"
                  viewBox="0 0 180 12"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9C45 3 135 2 178 8"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-slate-200 text-sm xl:text-base leading-relaxed max-w-md font-medium">
              Launch campus initiatives, assemble multidisciplinary squads with AI skills
              compatibility, and build tomorrow&apos;s solutions together.
            </p>
          </div>
        </div>

        {/* Bottom Subtle Brand Mark */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-300/80 font-medium">
          <span>Co Hub Campus Ecosystem</span>
          <span>&copy; {new Date().getFullYear()} Co Hub</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 relative flex flex-col min-h-screen bg-gradient-to-b from-[#F8FAFC] via-white to-[#EFF6FF]/60 px-6 py-8 sm:px-10">
        {/* Top Bar: Mobile Logo + Back Home */}
        <div className="flex items-center justify-between w-full max-w-md mx-auto lg:max-w-lg mb-4">
          <Link href="/" className="lg:hidden inline-flex items-center gap-2">
            <Logo size={34} animate={false} withText textClassName="text-[#0B1F44] font-bold text-lg font-display" />
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F44] bg-white border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-full shadow-2xs transition-all"
          >
            <ArrowLeft size={13} />
            Home
          </Link>
        </div>

        {/* Centered Auth Content */}
        <div className="flex-1 flex items-center justify-center w-full">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
