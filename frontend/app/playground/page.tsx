'use client';

import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import { ArrowLeft, Film, Pause, Play } from 'lucide-react';

interface CreditGroup {
  department: string;
  members: Array<{ name: string; role: string }>;
}

const CREDIT_GROUPS: CreditGroup[] = [
  {
    department: 'IT Department',
    members: [
      { name: 'Chamodya Devindi', role: 'IT Department Lead' },
      { name: 'Nimesha Sewwandi', role: 'Systems Administrator' },
      { name: 'Santhusha Ravindu Herath', role: 'Support Engineer' },
      { name: 'Vinuji Bandaranayake', role: 'Infrastructure Engineer' },
    ],
  },
  {
    department: 'AI & Data Science Department',
    members: [
      { name: 'Chathuka Pahasara', role: 'AI & Data Science Lead' },
      { name: 'Adipa Udayanga', role: 'Machine Learning Engineer' },
      { name: 'Archana Panchali', role: 'Data Engineer' },
      { name: 'Dinithi Yasasvi', role: 'AI Research Associate' },
    ],
  },
  {
    department: 'Cyber Security Department',
    members: [{ name: 'Vikum', role: 'Cyber Security Department Lead' }],
  },
  {
    department: 'Network Department',
    members: [{ name: 'Kushan Dewmina', role: 'Network Engineer' }],
  },
];

function CreditsBlock() {
  return (
    <div className="px-3 sm:px-8 md:px-10 text-center space-y-4 sm:space-y-6 pb-16 sm:pb-28">
      <div className="space-y-1 sm:space-y-1.5 pt-2">
        <div className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/10 border border-white/20 text-[8px] sm:text-[10px] md:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] !text-amber-300">
          <Film size={10} className="sm:w-3 sm:h-3" />
          <span>Co Hub Presents</span>
        </div>
        <h1 className="text-xs sm:text-xl md:text-3xl font-extrabold !text-white font-display tracking-wide leading-tight">
          Innovation Collaboration Hub
        </h1>
        <p className="text-[7px] sm:text-[10px] md:text-xs uppercase tracking-[0.16em] sm:tracking-[0.25em] !text-blue-200">
          The People Behind The Hub
        </p>
      </div>

      <div className="space-y-6 sm:space-y-10 md:space-y-12 pt-2 sm:pt-4">
        {CREDIT_GROUPS.map((group) => (
          <div key={group.department} className="space-y-2 sm:space-y-4">
            <div className="flex items-center justify-center gap-1.5 sm:gap-3 max-w-md mx-auto">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#60A5FA]/60" />
              <div className="px-2 sm:px-4 py-0.5 sm:py-1.5 rounded-full bg-[#1D4ED8]/35 border border-[#60A5FA]/50 shadow-[0_0_20px_rgba(37,99,235,0.28)] backdrop-blur-xs">
                <span
                  style={{ color: '#DBEAFE' }}
                  className="text-[7px] sm:text-[10px] md:text-xs font-extrabold uppercase tracking-[0.12em] sm:tracking-[0.22em] whitespace-nowrap"
                >
                  {group.department}
                </span>
              </div>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#60A5FA]/60" />
            </div>
            <div className="space-y-1.5 sm:space-y-2.5">
              {group.members.map((member) => (
                <div key={member.name} className="space-y-0.5">
                  <p className="text-[10px] sm:text-sm md:text-lg font-bold !text-white tracking-wide leading-tight">
                    {member.name}
                  </p>
                  <p className="text-[7px] sm:text-[10px] md:text-xs !text-blue-200/85 uppercase tracking-wider leading-tight">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Closing Logo & Sign-off */}
      <div className="pt-2 sm:pt-4 pb-2 flex flex-col items-center gap-1.5 sm:gap-2.5">
        <div className="p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white/10 border border-white/20 shadow-lg">
          <div className="hidden sm:block">
            <Logo size={48} />
          </div>
          <div className="sm:hidden">
            <Logo size={26} />
          </div>
        </div>
        <p className="text-[9px] sm:text-xs md:text-sm font-bold uppercase tracking-[0.2em] sm:tracking-[0.22em] !text-amber-300">
          Co Hub
        </p>
        <p className="text-[7px] sm:text-[10px] md:text-xs !text-blue-200/80 tracking-wider sm:tracking-widest uppercase">
          Thank You For Building Together &bull; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

export default function PlaygroundPage() {
  const [paused, setPaused] = useState(false);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center px-2 sm:px-6 py-16 sm:py-12 gap-4">
      {/* Minimal floating back bubble */}
      <Link
        href="/"
        aria-label="Back to Co Hub"
        className="fixed top-3 left-3 sm:top-5 sm:left-5 z-50 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/85 hover:bg-white text-[#0B1F44] border border-[#0B1F44]/15 shadow-sm backdrop-blur-md text-[11px] sm:text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5"
      >
        <ArrowLeft size={13} strokeWidth={2} />
        <span>Back</span>
      </Link>

      {/* Play / Pause Credits Control */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Play credits' : 'Pause credits'}
        className="fixed top-3 right-3 sm:top-5 sm:right-5 z-50 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/85 hover:bg-white text-[#0B1F44] border border-[#0B1F44]/15 shadow-sm backdrop-blur-md text-[11px] sm:text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        {paused ? <Play size={12} /> : <Pause size={12} />}
        <span className="sm:hidden">{paused ? 'Resume' : 'Pause'}</span>
        <span className="hidden sm:inline">{paused ? 'Resume Credits' : 'Pause Credits'}</span>
      </button>

      {/* Projector Screen Container */}
      <div className="relative w-full max-w-4xl mx-auto select-none">
        <img
          src="/projector_screen.png"
          alt="Projector Screen"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="w-full h-auto block drop-shadow-[0_24px_48px_rgba(8,22,50,0.35)]"
        />

        {/* Projected Cinema Screen Area inside the black frame */}
        <div
          className="absolute top-[18%] bottom-[15%] left-[13.8%] right-[13.8%] overflow-hidden bg-gradient-to-b from-[#060E21] via-[#0B1F44] to-[#060E21] text-white cursor-pointer"
          onClick={() => setPaused((p) => !p)}
          title={paused ? 'Click to resume credits' : 'Click to pause credits'}
        >
          {/* Transparent cat GIF integrated into the left empty space of the screen */}
          <img
            src="/gif/misskalem-cat.gif"
            alt="Cat mascot"
            className="pointer-events-none absolute left-1.5 sm:left-4 md:left-6 bottom-0 z-20 h-7 sm:h-12 md:h-20 w-auto object-contain opacity-90 drop-shadow-[0_0_18px_rgba(59,130,246,0.22)]"
          />
          {/* Subtle Projector Beam Glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 35%, rgba(59, 130, 246, 0.22) 0%, rgba(11, 31, 68, 0.05) 55%, rgba(2, 6, 23, 0.65) 100%)',
            }}
          />

          {/* Top & Bottom Cinema Fade Masks */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-5 sm:h-10 z-20 pointer-events-none bg-gradient-to-b from-[#060E21] to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-5 sm:h-10 z-20 pointer-events-none bg-gradient-to-t from-[#060E21] to-transparent"
          />

          {/* Seamless Scrolling Movie Credits (duplicated for zero-gap loop) */}
          <div
            className="relative z-10 cinema-credits-roll"
            style={{
              animationPlayState: paused ? 'paused' : 'running',
            }}
          >
            <CreditsBlock />
            <CreditsBlock />
          </div>
        </div>
      </div>

      {/* Subtle tap hint for touch/mobile devices */}
      <p className="text-[11px] font-medium text-[#0B1F44]/60 tracking-wide">
        {paused ? 'Paused — tap the screen to resume' : 'Tap the screen to pause credits'}
      </p>

      <style jsx>{`
        @keyframes cinemaCreditsRoll {
          0% {
            transform: translateY(0%);
          }
          100% {
            transform: translateY(-50%);
          }
        }
        .cinema-credits-roll {
          animation: cinemaCreditsRoll 26s linear infinite;
          will-change: transform;
        }
      `}</style>
    </main>
  );
}
