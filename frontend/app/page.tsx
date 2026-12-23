'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Users,
  Lightbulb,
  MessageSquare,
  ArrowRight,
  LogIn,
  Code2,
  BarChart3,
  CheckCircle2,
  LayoutDashboard,
  Compass,
  Trophy,
  Settings,
  Leaf,
  Sparkles,
} from 'lucide-react';
import GlowCard from '@/components/ui/GlowCard';
import Magnetic from '@/components/ui/Magnetic';
import Logo from '@/components/ui/Logo';
import Footer from '@/components/layout/Footer';
import HeroTeamIllustration from '@/components/ui/HeroTeamIllustration';
import { useAuthStore } from '@/lib/authStore';

export default function LandingPage() {
  const { token, user } = useAuthStore();
  const protectedHref = (path: string) => (token && user ? path : '/login');
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.98 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring', stiffness: 180, damping: 20 },
    },
  };

  const features = [
    {
      title: 'AI-Powered Team Up',
      description:
        'Find partners automatically based on technical expertise, proficiency synergy, and role compatibility.',
      icon: Users,
      href: '/match',
    },
    {
      title: 'Idea Evaluator',
      description:
        'Get immediate structured feedback, domain breakdown, and technical skill list recommendations from LLMs.',
      icon: Lightbulb,
      href: '/explore',
    },
    {
      title: 'AI Mentorship',
      description:
        'Stuck on architectural flow or server details? Chat with custom virtual mentors specialized in engineering.',
      icon: MessageSquare,
      href: '/messages',
    },
  ];

  return (
    <main
      suppressHydrationWarning
      className="relative min-h-screen bg-transparent overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle Co Hub ambient background glow layers */}
      <div className="absolute top-[-12%] right-[-8%] w-[45%] h-[45%] bg-[#2563EB]/10 rounded-full blur-[130px] pointer-events-none animate-blob-slow" />
      <div className="absolute bottom-[15%] left-[-10%] w-[40%] h-[40%] bg-[#0B1F44]/5 rounded-full blur-[130px] pointer-events-none animate-blob-slow [animation-delay:4s]" />

      {/* Top Navigation Header */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex justify-between items-center gap-2">
        <Link href="/" className="hover:opacity-90 transition-opacity shrink-0">
          <Logo
            size={38}
            withText
            textClassName="text-[#0B1F44] font-extrabold text-lg sm:text-xl tracking-tight font-display"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/80 p-1 text-sm font-medium text-slate-600 shadow-xs backdrop-blur-md">
          <Link
            href={protectedHref('/explore')}
            className="rounded-full px-4 py-1.5 transition-all hover:bg-blue-50 hover:text-[#2563EB]"
          >
            Features
          </Link>
          <Link
            href={protectedHref('/dashboard')}
            className="rounded-full px-4 py-1.5 transition-all hover:bg-blue-50 hover:text-[#2563EB]"
          >
            Workspace
          </Link>
          <Link
            href={protectedHref('/students')}
            className="rounded-full px-4 py-1.5 transition-all hover:bg-blue-50 hover:text-[#2563EB]"
          >
            Departments
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B1F44] shadow-xs transition-all hover:border-[#2563EB]/40 hover:bg-blue-50/70 hover:text-[#2563EB]"
          >
            <LogIn size={14} className="sm:w-[15px] sm:h-[15px]" />
            <span>Sign In</span>
          </Link>
          <Magnetic>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#0B1F44] hover:bg-[#16336B] text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-sm transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span className="sm:hidden">Sign Up</span>
              <span className="hidden sm:inline">Create Free Account</span>
              <ArrowRight size={14} className="sm:w-[15px] sm:h-[15px]" />
            </Link>
          </Magnetic>
        </div>
      </header>

      {/* Hero Section (2-column layout) */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl w-full mx-auto px-6 pt-10 pb-16 lg:pt-14 lg:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headline & CTAs */}
          <div className="lg:col-span-6 text-left space-y-6">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-[#0B1F44]/10 backdrop-blur-md shadow-xs"
            >
              <span className="text-[#0B1F44] text-xs font-bold tracking-wide uppercase">
                Collaborate &amp; Innovate
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#0B1F44] leading-[1.1] font-display"
            >
              Where Big Ideas
              <br />
              Find Their Perfect{' '}
              <span className="relative inline-block text-[#2563EB]">
                Teams
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 text-[#3B82F6]/60"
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
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-slate-600 font-medium text-base sm:text-lg max-w-xl leading-relaxed"
            >
              Launch campus initiatives, assemble multidisciplinary squads with AI skills
              compatibility, and build tomorrow&apos;s solutions together.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Magnetic>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 bg-[#0B1F44] hover:bg-[#16336B] text-white font-semibold px-7 py-3.5 rounded-full text-sm shadow-md shadow-[#0B1F44]/15 transition-all duration-200 hover:-translate-y-0.5"
                >
                  Create Free Account
                  <ArrowRight size={16} />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href={protectedHref('/students')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-[#0B1F44] bg-white/80 hover:bg-white border border-slate-200 hover:border-[#2563EB]/40 shadow-xs transition-all duration-200"
                >
                  Browse Innovators
                  <ArrowRight size={15} className="text-[#2563EB]" />
                </Link>
              </Magnetic>
            </motion.div>
          </div>

          {/* Right Column: Co Hub Team Illustration */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <HeroTeamIllustration />
          </motion.div>
        </div>
      </motion.section>

      {/* Powered Features Section */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="relative z-10 max-w-7xl w-full mx-auto px-6 py-12"
      >
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-slate-300" />
            <span className="text-[11px] font-mono font-semibold tracking-widest uppercase text-[#2563EB]">
              Powered Features
            </span>
            <span className="h-px w-8 bg-slate-300" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F44] font-display tracking-tight">
            Build Smarter, <span className="text-[#2563EB]">Together</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Launch campus initiatives, evaluate ideas, and collaborate with the right teammates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title} variants={itemVariants}>
                <GlowCard className="p-6 h-full flex flex-col justify-between bg-white/90 border border-slate-200/90 shadow-sm">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#0B1F44] flex items-center justify-center text-white mb-5 shadow-sm">
                      <Icon size={20} strokeWidth={1.75} />
                    </div>
                    <h3 className="text-[#0B1F44] font-bold text-lg mb-2 font-display">
                      {feat.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{feat.description}</p>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Link
                      href={protectedHref(feat.href)}
                      aria-label={`Go to ${feat.title}`}
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-[#0B1F44] text-[#0B1F44] hover:text-white flex items-center justify-center transition-colors duration-200"
                    >
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </GlowCard>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Platform Showcase Section */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="relative z-10 max-w-7xl w-full mx-auto px-6 py-14 lg:py-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <motion.div variants={itemVariants} className="lg:col-span-5 space-y-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#2563EB]">
              The Co Hub Platform
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F44] font-display leading-tight">
              A Complete Collaboration Hub
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              From discovering talent to launching initiatives, Co Hub brings everything you need in
              one place.
            </p>

            <ul className="space-y-3 pt-1">
              {[
                'Find and connect with skilled innovators',
                'Launch and join campus initiatives',
                'Track your progress and contributions',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-medium text-[#0B1F44]">
                  <CheckCircle2 size={18} className="text-[#2563EB] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3">
              <Magnetic>
                <Link
                  href={protectedHref('/dashboard')}
                  className="inline-flex items-center gap-2 bg-[#0B1F44] hover:bg-[#16336B] text-white font-semibold px-6 py-3 rounded-full text-sm shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  Explore the Platform
                  <ArrowRight size={15} />
                </Link>
              </Magnetic>
            </div>
          </motion.div>

          {/* Right Column: Clean Dashboard Preview Window */}
          <motion.div variants={itemVariants} className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-[#0B1F44]/10 overflow-hidden grid grid-cols-12 min-h-[300px]">
              {/* Mini Navy Sidebar */}
              <div className="col-span-4 sm:col-span-3 bg-[#0B1F44] text-white p-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Logo size={26} animate={false} />
                    <span className="font-bold text-xs tracking-tight font-display">Co Hub</span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-300">
                    {[
                      { label: 'Dashboard', icon: LayoutDashboard, active: true },
                      { label: 'Explore', icon: Compass, active: false },
                      { label: 'Innovators', icon: Users, active: false },
                      { label: 'Leaderboard', icon: Trophy, active: false },
                      { label: 'Settings', icon: Settings, active: false },
                    ].map((nav) => {
                      const NavIcon = nav.icon;
                      return (
                        <div
                          key={nav.label}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg ${
                            nav.active ? 'bg-[#2563EB] text-white font-semibold' : 'text-slate-300'
                          }`}
                        >
                          <NavIcon size={13} />
                          <span className="truncate">{nav.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">v1.0.0</div>
              </div>

              {/* Main Preview Area */}
              <div className="col-span-8 sm:col-span-9 bg-slate-50/70 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#0B1F44] font-display">
                      Workspace Dashboard
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Manage project requests, matches, and team recommendations.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-[#0B1F44] to-[#2563EB] text-white p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-bold font-display !text-white">AI Team Matching &amp; Mentorship</p>
                    <p className="text-[11px] !text-blue-100">
                      Assemble squads based on verified technical skills.
                    </p>
                  </div>
                  <Link
                    href={protectedHref('/match')}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-white text-[#0B1F44] text-[11px] font-bold hover:bg-blue-50 transition-colors"
                  >
                    Open &rarr;
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { title: 'Projects', sub: 'Create & manage' },
                    { title: 'Skill Quiz', sub: 'Verify expertise' },
                    { title: 'Team Chat', sub: 'Real-time sync' },
                  ].map((tile) => (
                    <div
                      key={tile.title}
                      className="rounded-xl bg-white border border-slate-200 p-3 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#0B1F44]">{tile.title}</p>
                      <p className="text-[10px] text-slate-500">{tile.sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Floating Bubble Button to Falling Leaves Playground */}
      <Link
        href="/playground"
        title="Open Falling Leaves Playground"
        className="fixed bottom-6 right-6 z-40 group inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-white/90 hover:bg-[#0B1F44] text-[#0B1F44] hover:text-white border border-[#0B1F44]/15 shadow-lg shadow-[#0B1F44]/15 backdrop-blur-md transition-all duration-300 hover:scale-105"
      >
        <span className="w-7 h-7 rounded-full bg-[#2563EB]/10 group-hover:bg-[#2563EB] text-[#2563EB] group-hover:text-white flex items-center justify-center transition-colors">
          <Leaf size={15} strokeWidth={2} />
        </span>
        <span className="text-xs font-semibold pr-1">Leaves Playground</span>
      </Link>

      {/* Footer */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 pb-8">
        <Footer />
      </div>
    </main>
  );
}
