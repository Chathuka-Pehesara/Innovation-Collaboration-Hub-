'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/lib/authStore';
import { getProfile } from '@/lib/api/profileApi';
import CoHubXpIcon from '@/components/ui/CoHubXpIcon';
import CoHubTierBadge, { SkillTierKey } from '@/components/ui/CoHubTierBadge';
import {
  BookOpen,
  ClipboardCheck,
  Users,
  CheckSquare,
  FolderCheck,
  ShieldCheck,
  Compass,
  MessageSquare,
  ArrowRight,
  Award,
  TrendingUp,
} from 'lucide-react';

const LEVEL_MILESTONES = [
  { level: 'Level 1', range: '0 – 99 XP', title: 'Explorer' },
  { level: 'Level 2', range: '100 – 199 XP', title: 'Builder' },
  { level: 'Level 3', range: '200 – 299 XP', title: 'Contributor' },
  { level: 'Level 5', range: '400 – 499 XP', title: 'Lead Innovator' },
  { level: 'Level 10+', range: '900+ XP', title: 'Hub Pioneer' },
];

const XP_RULES = [
  {
    title: '1. Entry Skill Verification',
    xp: '+10 XP',
    subtitle: 'One-time per skill',
    desc: 'Pass a randomized 5-question assessment to verify and add a skill to your profile.',
    Icon: ClipboardCheck,
    pill: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  },
  {
    title: '2. Join a Project Team',
    xp: '+5 XP / skill',
    subtitle: 'On acceptance',
    desc: 'Whenever your project invitation or join request is accepted, each matching verified skill gains +5 XP.',
    Icon: Users,
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    title: '3. Complete Kanban Tasks',
    xp: '+5 XP / skill',
    subtitle: 'Per completed task',
    desc: 'When your assigned project task is marked Done for the first time, matching project skills earn +5 XP.',
    Icon: CheckSquare,
    pill: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    title: '4. Complete a Project',
    xp: '+15 XP / skill',
    subtitle: 'Project finish bonus',
    desc: 'When the project owner marks a project Completed, active team members earn +15 XP per matching skill.',
    Icon: FolderCheck,
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
  },
];

const TIERS: Array<{ tier: SkillTierKey; name: string; xp: string }> = [
  { tier: 'novice', name: 'Novice', xp: '10+ XP' },
  { tier: 'bronze', name: 'Bronze', xp: '100+ XP' },
  { tier: 'silver', name: 'Silver', xp: '300+ XP' },
  { tier: 'gold', name: 'Gold', xp: '500+ XP' },
  { tier: 'platinum', name: 'Platinum', xp: '800+ XP' },
];

export default function HubGuidePage() {
  const { user } = useAuthStore();
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    const uid = user?.id || (typeof window !== 'undefined' ? localStorage.getItem('userId') : null);
    if (!uid) return;
    getProfile(uid)
      .then((p) => {
        const totalXp = p.xp || 0;
        const computedLevel = Math.floor(totalXp / 100) + 1;
        setXp(totalXp);
        setLevel(Math.max(p.level || 1, computedLevel));
      })
      .catch(() => {});
  }, [user?.id]);

  const xpIntoCurrentLevel = xp % 100;
  const xpToNextLevel = 100 - xpIntoCurrentLevel;

  return (
    <div className="max-w-[1440px] mx-auto space-y-7 pb-10">
      {/* Dark-Navy Co Hub Guide Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 md:p-10 text-white shadow-md">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute right-8 bottom-2 w-52 h-auto opacity-[0.12] pointer-events-none select-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-blue-200 tracking-wide">
              <BookOpen size={13} className="text-amber-300" />
              <span>CO HUB GUIDE &amp; PROGRESSION SYSTEM</span>
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold !text-white font-display tracking-tight">
              Levels, Skill XP &amp; Hub Guidelines
            </h1>
            <p className="text-sm md:text-base text-blue-100/85 leading-relaxed max-w-2xl">
              Learn how your overall Co Hub Level progresses, how to upgrade your skill crests fairly through real teamwork, and how collaboration flows work.
            </p>
          </div>

          {/* Live Level Progress Card */}
          <div className="lg:col-span-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  Your Current Standing
                </p>
                <p className="text-2xl font-extrabold !text-white font-display mt-0.5">
                  Level {level}
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                <CoHubXpIcon size={18} />
                <span>{xp.toLocaleString()} XP</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpIntoCurrentLevel}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-[#60A5FA]"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-blue-100/85 font-medium">
                <span>{xpIntoCurrentLevel} / 100 XP in current level</span>
                <span>{xpToNextLevel} XP to Level {level + 1}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 0: Start Here — 5-Step Journey for New Members */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B1F44] text-white flex items-center justify-center">
              <Compass size={19} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B1F44] font-display">
                New Here? How Co Hub Works in 5 Steps
              </h2>
              <p className="text-xs text-slate-500">
                Follow this roadmap from setting up your profile to leading real campus projects.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-[11px] font-bold uppercase tracking-wider">
            Start Here
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              step: '01',
              title: 'Set Up Your Profile',
              desc: 'Add your bio, specialization, GitHub, LinkedIn, and portfolio links so teams can find you and track real commits.',
              href: '/settings',
              cta: 'Open Settings',
              Icon: ShieldCheck,
            },
            {
              step: '02',
              title: 'Verify Your Skills',
              desc: 'Take a one-time 5-question check per skill. Passing adds it to your profile with +10 XP and unlocks skill growth.',
              href: '/profile',
              cta: 'Verify Skills',
              Icon: ClipboardCheck,
            },
            {
              step: '03',
              title: 'Explore or Launch',
              desc: 'Browse Open projects to join, or publish your own with a required public GitHub repository link.',
              href: '/explore',
              cta: 'Explore Projects',
              Icon: Compass,
            },
            {
              step: '04',
              title: 'Match & Collaborate',
              desc: 'Use AI Team Matching to invite students to a specific project, manage invitations, and coordinate inside Team Chat.',
              href: '/match',
              cta: 'Team Matching',
              Icon: Users,
            },
            {
              step: '05',
              title: 'Build, Earn XP & Rank',
              desc: 'Complete Kanban tasks, push commits, finish projects, unlock Platinum skill crests, and climb the Leaderboard.',
              href: '/leaderboard',
              cta: 'Leaderboard',
              Icon: Award,
            },
          ].map(({ step, title, desc, href, cta, Icon }) => (
            <div
              key={step}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 hover:bg-white hover:border-[#2563EB]/40 hover:shadow-sm transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center rounded-lg bg-[#0B1F44] px-2 py-0.5 text-[11px] font-extrabold text-white tracking-wider">
                    STEP {step}
                  </span>
                  <Icon size={16} className="text-[#2563EB]" />
                </div>
                <h3 className="text-sm font-extrabold text-[#0B1F44] font-display leading-snug">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {desc}
                </p>
              </div>
              <Link
                href={href}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:text-[#0B1F44] transition-colors"
              >
                <span>{cta}</span>
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Section 1: How Overall User Level Works */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0B1F44] font-display">
                How Your Overall Level Works
              </h2>
              <p className="text-xs text-slate-500">
                Every <strong>100 Total XP</strong> earned across your skills automatically advances you by <strong>+1 Level</strong> (starting at Level 1).
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#0B1F44] text-white text-xs font-bold">
            100 XP = +1 Level
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {LEVEL_MILESTONES.map((m, idx) => (
            <div
              key={m.level}
              className={`rounded-2xl p-4 border transition-all ${
                idx === LEVEL_MILESTONES.length - 1
                  ? 'bg-gradient-to-br from-[#081632] to-[#17397D] text-white border-[#1E3A8A]'
                  : 'bg-[#F8FAFC] border-slate-200/80 text-[#0B1F44]'
              }`}
            >
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  idx === LEVEL_MILESTONES.length - 1 ? 'text-amber-300' : 'text-[#2563EB]'
                }`}
              >
                {m.level}
              </p>
              <p
                className={`text-sm font-bold mt-1 ${
                  idx === LEVEL_MILESTONES.length - 1 ? '!text-white' : 'text-[#0B1F44]'
                }`}
              >
                {m.title}
              </p>
              <p
                className={`text-[11px] mt-1 font-medium ${
                  idx === LEVEL_MILESTONES.length - 1 ? 'text-blue-200' : 'text-slate-500'
                }`}
              >
                {m.range}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: How to Earn Skill & Overall XP */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#0B1F44] font-display">
            How to Earn Skill &amp; Profile XP
          </h2>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline underline-offset-4"
          >
            <span>Go to My Skills</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {XP_RULES.map((rule) => {
            const Icon = rule.Icon;
            return (
              <div
                key={rule.title}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                      <Icon size={18} />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${rule.pill}`}
                    >
                      {rule.xp}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F44] font-display">
                      {rule.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                      {rule.subtitle}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rule.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Skill Mastery Tiers */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Award size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0B1F44] font-display">
              Skill Mastery Crests &amp; Achievements
            </h2>
            <p className="text-xs text-slate-500">
              Each individual skill levels up its crest badge as you gain XP on that skill—and unlocks honors in your Achievements Trophy Wall.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {TIERS.map((t) => (
            <div
              key={t.tier}
              className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 flex flex-col items-center text-center gap-2"
            >
              <CoHubTierBadge tier={t.tier} size={52} />
              <p className="text-sm font-extrabold text-[#0B1F44] font-display">{t.name}</p>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-[#2563EB]">
                {t.xp}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Hub Collaboration & Fair Play Guidelines */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Compass size={17} />
          </div>
          <h3 className="text-sm font-bold text-[#0B1F44] font-display">
            Project Visibility Rules
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Only <strong>Open / In Progress</strong> projects appear in Explore Projects. <strong>Draft</strong>, <strong>Completed</strong>, and <strong>Archived</strong> projects remain private to the owner.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <MessageSquare size={17} />
          </div>
          <h3 className="text-sm font-bold text-[#0B1F44] font-display">
            Team Channels vs Direct Messages
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Use <strong>Direct Messages</strong> to ask a project owner questions before joining. Once accepted, you unlock the private <strong>Project Team Channel</strong>.
          </p>
        </div>

        <div className="rounded-3xl bg-[#0B1F44] text-white p-6 shadow-md space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 text-amber-300 flex items-center justify-center">
            <ShieldCheck size={17} />
          </div>
          <h3 className="text-sm font-bold !text-white font-display">
            Fair Play &amp; Anti-Cheat Policy
          </h3>
          <p className="text-xs text-blue-100/85 leading-relaxed">
            Entry skill assessments can only be taken once per skill so nobody can farm XP with AI tools. Real XP comes from shipping tasks, joining squads, and completing projects.
          </p>
        </div>
      </section>
    </div>
  );
}
