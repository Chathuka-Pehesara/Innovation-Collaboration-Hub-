'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PlaygroundPage() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      {/* Minimal floating back bubble so users can return without cluttering the falling-leaves playground */}
      <Link
        href="/"
        aria-label="Back to Co Hub"
        className="fixed top-5 left-5 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/75 hover:bg-white text-[#0B1F44] border border-[#0B1F44]/15 shadow-sm backdrop-blur-md text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        Back
      </Link>
    </main>
  );
}
