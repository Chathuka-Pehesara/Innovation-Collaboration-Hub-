'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  GitBranch,
  Users,
  Award,
  Lock,
  FileText,
} from 'lucide-react';

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'GitHub Repository & Contributor Tracking',
    Icon: GitBranch,
    highlight: true,
    body: 'When you link a GitHub repository URL to a Co Hub project, you grant our system permission to access public repository metadata, commit history, and contributor profiles. We use this data to display live Contributor Commit Rankings, calculate activity heatmaps, and credit verified members for their contributions.',
  },
  {
    number: '02',
    title: 'Fair Play & Skill Verification',
    Icon: Award,
    highlight: false,
    body: 'Entry skill assessments are limited to one verified pass per skill to keep progression fair. Additional skill XP and Co Hub tier crests are earned through real collaboration—joining project teams, completing Kanban tasks, and shipping projects.',
  },
  {
    number: '03',
    title: 'Team Collaboration & Messaging',
    Icon: Users,
    highlight: false,
    body: 'Project channels are reserved for accepted team members and project leads. Direct messages allow prospective collaborators to connect with project owners respectfully before joining.',
  },
  {
    number: '04',
    title: 'Privacy & Account Responsibility',
    Icon: Lock,
    highlight: false,
    body: 'You are responsible for keeping your account credentials secure and ensuring any repository or portfolio links you share are authorized for public or team viewing.',
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#F4F7FB] py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Back Link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0B1F44] hover:border-[#2563EB] hover:text-[#2563EB] transition-all shadow-2xs"
        >
          <ArrowLeft size={14} />
          <span>Back to Co Hub</span>
        </Link>

        {/* Dark-Navy Co Hub Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-8 md:p-10 text-white shadow-md">
          <img
            src="/lion-watermark.png"
            alt=""
            aria-hidden="true"
            style={{ opacity: 0.1 }}
            className="hidden sm:block absolute right-8 bottom-2 w-44 h-auto pointer-events-none select-none"
          />
          <div className="relative z-10 space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-blue-200 tracking-wide">
              <FileText size={13} className="text-amber-300" />
              <span>CO HUB LEGAL &amp; PLATFORM TERMS</span>
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold !text-white font-display tracking-tight">
              Terms of Service
            </h1>
            <p className="text-sm text-blue-100/85 leading-relaxed">
              Clear, transparent guidelines on how Co Hub operates, how repository tracking works, and what you agree to when collaborating on the platform.
            </p>
          </div>
        </section>

        {/* Terms Sections */}
        <div className="space-y-4">
          {TERMS_SECTIONS.map((sec) => {
            const Icon = sec.Icon;
            return (
              <section
                key={sec.number}
                className={`rounded-3xl p-6 md:p-7 border transition-all ${
                  sec.highlight
                    ? 'bg-gradient-to-br from-[#EFF6FF] to-white border-blue-200 shadow-sm'
                    : 'bg-white border-slate-200/80 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      sec.highlight
                        ? 'bg-[#0B1F44] text-amber-300'
                        : 'bg-[#EFF6FF] text-[#2563EB]'
                    }`}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-extrabold text-[#2563EB]">
                        {sec.number}
                      </span>
                      <h2 className="text-base md:text-lg font-bold text-[#0B1F44] font-display">
                        {sec.title}
                      </h2>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="rounded-2xl bg-[#0B1F44] text-white p-5 flex items-center gap-3 text-xs">
          <ShieldCheck size={18} className="text-amber-300 shrink-0" />
          <span className="text-blue-100/90">
            Last updated {new Date().getFullYear()} &bull; Innovation Collaboration Hub (Co Hub).
          </span>
        </div>
      </div>
    </div>
  );
}
