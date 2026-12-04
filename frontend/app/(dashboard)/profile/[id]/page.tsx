/**
 * @file        page.tsx  (app/(dashboard)/profile/[id]/page.tsx)
 * @owner       IT Team
 * @description Public student profile page — shows avatar, bio, skills, portfolio,
 *              availability, and social links. Edit button visible to profile owner.
 * @depends     lib/profileApi.ts, lib/authStore.ts, components/profile/*
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProfile, Profile } from '@/lib/api/profileApi';
import { useAuthStore } from '@/lib/authStore';
import { AvatarWithFallback } from '@/components/profile/AvatarWithFallback';
import { SkillBadge } from '@/components/profile/SkillBadge';
import { PortfolioCard } from '@/components/profile/PortfolioCard';
import { AvailabilityDisplay } from '@/components/profile/AvailabilityDisplay';
import { SocialLinks } from '@/components/profile/SocialLinks';
import CoHubXpIcon from '@/components/ui/CoHubXpIcon';
import {
  ArrowLeft,
  Award,
  Code2,
  Clock,
  Calendar,
  Briefcase,
  ShieldCheck,
  Edit3,
  MessageSquare,
} from 'lucide-react';

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwner = currentUser?.id === id;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProfile(id)
      .then(setProfile)
      .catch(() => setError('Profile not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="w-9 h-9 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading profile…</span>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-3xl p-12 max-w-lg mx-auto text-center space-y-4 shadow-xs">
        <p className="text-slate-600 text-sm font-medium">{error || 'Something went wrong.'}</p>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary px-5 py-2 text-xs mx-auto"
        >
          <ArrowLeft size={14} />
          <span>Go back</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Hero Profile Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 md:p-9 text-white shadow-md">
        {/* Exact Co Hub Lion Watermark Signature */}
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute right-6 bottom-3 w-52 h-auto opacity-[0.13] pointer-events-none select-none"
        />

        {/* Top Action Row */}
        <div className="relative z-10 flex items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 !text-white border border-white/15 text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            {isOwner ? (
              <Link
                href="/profile/edit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#EFF6FF] text-[#0B1F44] text-xs font-semibold shadow-sm transition-all hover:-translate-y-0.5"
              >
                <Edit3 size={14} className="text-[#2563EB]" />
                <span>Edit Profile</span>
              </Link>
            ) : (
              <Link
                href="/messages"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#EFF6FF] text-[#0B1F44] text-xs font-semibold shadow-sm transition-all hover:-translate-y-0.5"
              >
                <MessageSquare size={14} className="text-[#2563EB]" />
                <span>Message</span>
              </Link>
            )}
          </div>
        </div>

        {/* Profile Identity */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="relative shrink-0">
            <div className="rounded-full p-1 bg-gradient-to-br from-blue-200 to-white/60 shadow-lg">
              <AvatarWithFallback
                src={profile.avatarUrl}
                name={profile.name}
                size="lg"
                className="rounded-full"
              />
            </div>
            <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0B1F44] border-2 border-white flex items-center justify-center text-amber-400 shadow-xs">
              <Award size={14} />
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-extrabold !text-white tracking-tight font-display">
                {profile.name}
              </h1>
              {profile.specialization && (
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#081632]/70 border border-white/20 text-white font-semibold">
                  <ShieldCheck size={12} className="text-amber-400" />
                  {profile.specialization}
                </span>
              )}
            </div>

            <p className="text-blue-100/85 text-sm leading-relaxed max-w-2xl">
              {profile.bio || 'Collaborating on campus innovation projects.'}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <SocialLinks
                github={profile.githubUrl}
                linkedin={profile.linkedinUrl}
                portfolio={profile.portfolioUrl}
                twitter={profile.twitterUrl}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Award size={18} />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Level</p>
            <p className="text-lg font-extrabold text-[#0B1F44] leading-tight">{profile.level}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <CoHubXpIcon size={20} />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Experience</p>
            <p className="text-lg font-extrabold text-[#0B1F44] leading-tight">
              {profile.xp.toLocaleString()} XP
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Code2 size={18} />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Skills</p>
            <p className="text-lg font-extrabold text-[#0B1F44] leading-tight">
              {profile.skills.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Availability</p>
            <p className="text-lg font-extrabold text-[#0B1F44] leading-tight">
              {profile.availableHours > 0 ? `${profile.availableHours}h / wk` : 'Flexible'}
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Skills + Portfolio */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Code2 size={16} />
              </div>
              <h2 className="text-base font-bold text-[#0B1F44]">Skills</h2>
            </div>

            {profile.skills.length === 0 ? (
              <p className="text-slate-400 text-sm italic">No skills listed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <SkillBadge key={skill.id} name={skill.name} level={skill.level} score={skill.score} />
                ))}
              </div>
            )}
          </section>

          {profile.portfolioItems.length > 0 && (
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Briefcase size={16} />
                </div>
                <h2 className="text-base font-bold text-[#0B1F44]">Portfolio</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.portfolioItems.map((item) => (
                  <PortfolioCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: Availability & Member Info */}
        <div className="lg:col-span-1 space-y-6">
          <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Calendar size={16} />
              </div>
              <h2 className="text-base font-bold text-[#0B1F44]">Availability</h2>
            </div>
            <AvailabilityDisplay hours={profile.availableHours} days={profile.availableDays} />
          </section>
        </div>
      </div>
    </div>
  );
}
