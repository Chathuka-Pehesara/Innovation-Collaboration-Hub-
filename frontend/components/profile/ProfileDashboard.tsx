/**
 * @file        ProfileDashboard.tsx
 * @owner       IT Team
 * @description Complete profile management dashboard combining all profile components
 * @depends     React, Next.js, profileApi
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Profile, getProfile } from '@/lib/api/profileApi';
import EditProfileForm from './EditProfileForm';
import AvatarUpload from './AvatarUpload';
import SkillsManager from './SkillsManager';
import { SkillBadge } from './SkillBadge';
import ProfileBadges from './ProfileBadges';
import PortfolioManager from './PortfolioManager';
import AvailabilitySettings from './AvailabilitySettings';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import EmptyState from '@/components/EmptyState';
import CoHubXpIcon from '@/components/ui/CoHubXpIcon';
import {
  User,
  Edit3,
  Code2,
  Briefcase,
  Calendar,
  Award,
  Clock,
  Trophy,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

type ProfileTab = 'overview' | 'edit' | 'skills' | 'portfolio' | 'achievements' | 'availability';

interface ProfileDashboardProps {
  userId: string;
  mode?: 'all' | 'profile' | 'settings';
  defaultTab?: ProfileTab | 'avatar';
}

export default function ProfileDashboard({
  userId,
  mode = 'all',
  defaultTab,
}: ProfileDashboardProps) {
  const resolvedDefault: ProfileTab =
    defaultTab === 'avatar'
      ? 'edit'
      : defaultTab || (mode === 'settings' ? 'edit' : 'overview');

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>(resolvedDefault);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const data = await getProfile(userId);
      setProfile(data);
      setError(null);
    } catch (err) {
      setError('Failed to load profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSkeleton />;
  if (error) return <EmptyState message={error} />;
  if (!profile) return <EmptyState message="Profile not found" />;

  const allTabs: Array<{ id: ProfileTab; label: string; Icon: typeof User }> = [
    { id: 'overview', label: 'Overview', Icon: User },
    { id: 'edit', label: 'Edit Profile', Icon: Edit3 },
    { id: 'skills', label: 'Skills', Icon: Code2 },
    { id: 'portfolio', label: 'Portfolio', Icon: Briefcase },
    { id: 'achievements', label: 'Achievements', Icon: Trophy },
    { id: 'availability', label: 'Availability', Icon: Calendar },
  ];

  const tabs =
    mode === 'profile'
      ? allTabs.filter(
          (t) =>
            t.id === 'overview' ||
            t.id === 'skills' ||
            t.id === 'portfolio' ||
            t.id === 'achievements'
        )
      : mode === 'settings'
      ? allTabs.filter((t) => t.id === 'edit' || t.id === 'availability')
      : allTabs;

  return (
    <div className="space-y-6 relative z-10 w-full max-w-7xl mx-auto pb-10">
      {/* Dark-Navy Co Hub Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 md:p-9 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
      >
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute right-6 bottom-2 w-48 h-auto opacity-[0.13] pointer-events-none select-none"
        />

        <div className="flex items-center gap-5 relative z-10">
          <div className="relative shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full p-1 bg-gradient-to-br from-blue-200 to-white/60 shadow-lg">
              {profile.avatarUrl && !imgError ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full rounded-full object-cover bg-[#081632]"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#0B1F44] flex items-center justify-center font-extrabold text-3xl text-white">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <span
              title={`Level ${profile.level}`}
              className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-[#0B1F44] border-2 border-white inline-flex items-center gap-1 text-white text-[11px] font-extrabold shadow-xs"
            >
              <Award size={11} className="text-amber-400" />
              <span>{profile.level}</span>
            </span>
          </div>

          <div className="space-y-2 min-w-0">
            <h1 className="text-2xl md:text-3xl font-extrabold !text-white tracking-tight font-display truncate">
              {profile.name}
            </h1>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white">
              <ShieldCheck size={13} className="text-amber-300" />
              {profile.specialization || 'Student'}
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="px-5 py-3 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xs flex items-center gap-3 text-white">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
              <CoHubXpIcon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                Total XP
              </p>
              <p className="text-xl font-extrabold !text-white leading-tight">
                {profile.xp.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs Menu */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 shadow-2xs flex overflow-x-auto gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.Icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-2.5 text-xs md:text-sm font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer z-10 flex-1 flex justify-center items-center gap-2 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-500 hover:text-[#0B1F44] hover:bg-[#F8FAFC]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId={`activeProfileTab-${mode}`}
                  className="absolute inset-0 bg-[#0B1F44] rounded-xl shadow-sm -z-10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
                />
              )}
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div>
        <AnimatePresence mode="wait">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
            >
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                  <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                    <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                      <User size={16} />
                    </div>
                    <h2 className="text-lg font-bold text-[#0B1F44] font-display">
                      Profile Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
                      <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                        Email
                      </p>
                      <p className="font-semibold text-sm text-[#0B1F44] mt-1 truncate">
                        {profile.email}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
                      <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                        Specialization
                      </p>
                      <p className="font-semibold text-sm text-[#0B1F44] mt-1">
                        {profile.specialization || 'N/A'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
                      <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                        Member Since
                      </p>
                      <p className="font-semibold text-sm text-[#0B1F44] mt-1">
                        {new Date(profile.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
                      <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                        Level
                      </p>
                      <p className="font-semibold text-sm text-[#0B1F44] mt-1">
                        Level {profile.level}
                      </p>
                    </div>

                    {profile.githubUsername && profile.githubTitle && (
                      <div className="sm:col-span-2 bg-[#EFF6FF]/70 p-4 rounded-2xl border border-blue-200/70 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] text-[#2563EB] uppercase tracking-wider font-bold">
                            GitHub Contributor Rank
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-bold text-sm text-[#0B1F44]">
                              {profile.githubTitle}
                            </span>
                            <span className="text-xs font-semibold px-2.5 py-0.5 bg-white text-[#2563EB] border border-blue-200/80 rounded-full">
                              {profile.githubPrCount} PRs
                            </span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white text-amber-500 flex items-center justify-center shadow-2xs shrink-0">
                          <Trophy size={18} />
                        </div>
                      </div>
                    )}
                  </div>

                  {profile.bio && (
                    <div className="pt-4 border-t border-slate-100">
                      <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">
                        Bio
                      </p>
                      <p className="text-slate-600 text-sm leading-relaxed">{profile.bio}</p>
                    </div>
                  )}
                </div>

                {/* Skills Overview */}
                {profile.skills && profile.skills.length > 0 && (
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                          <Code2 size={16} />
                        </div>
                        <h2 className="text-lg font-bold text-[#0B1F44] font-display">
                          Verified Skills
                        </h2>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-bold">
                        {profile.skills.length} Total
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {profile.skills.slice(0, 6).map((skill) => (
                        <SkillBadge
                          key={skill.id}
                          name={skill.name}
                          level={skill.level}
                          score={skill.score}
                        />
                      ))}
                    </div>
                    {profile.skills.length > 6 && (
                      <div className="text-xs text-[#2563EB] font-semibold pt-1">
                        +{profile.skills.length - 6} more skills in Skills tab
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column - Stats & Socials */}
              <div className="space-y-6">
                <div className="rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#1D4ED8] text-white shadow-md p-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-blue-200 uppercase font-semibold tracking-wider">
                      XP Points
                    </p>
                    <p className="text-3xl font-extrabold !text-white mt-1.5">
                      {profile.xp.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-amber-300">
                    <CoHubXpIcon size={22} />
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">
                      Weekly Hours
                    </p>
                    <p className="text-3xl font-extrabold text-[#0B1F44] mt-1.5">
                      {profile.availableHours}h
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
                    <Clock size={20} />
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
                  <h3 className="font-bold text-base text-[#0B1F44] font-display">
                    Social Links
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      { label: 'GitHub', url: profile.githubUrl },
                      { label: 'LinkedIn', url: profile.linkedinUrl },
                      { label: 'Portfolio', url: profile.portfolioUrl },
                      { label: 'Twitter', url: profile.twitterUrl },
                    ]
                      .filter((item) => Boolean(item.url))
                      .map((item) => (
                        <a
                          key={item.label}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-slate-200/70 hover:border-blue-200 text-xs font-semibold text-[#0B1F44] hover:text-[#2563EB] transition-colors"
                        >
                          <span>{item.label}</span>
                          <ExternalLink size={13} />
                        </a>
                      ))}
                    {!profile.githubUrl &&
                      !profile.linkedinUrl &&
                      !profile.portfolioUrl &&
                      !profile.twitterUrl && (
                        <p className="text-slate-400 text-xs">No social links added yet</p>
                      )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Edit Profile Tab (Combined Avatar Upload + Edit Profile Form) */}
          {activeTab === 'edit' && (
            <motion.div
              key="edit"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-5">
                <AvatarUpload
                  userId={userId}
                  currentAvatarUrl={profile.avatarUrl}
                  onSuccess={(url) => {
                    setImgError(false);
                    setProfile({ ...profile, avatarUrl: url });
                  }}
                />
              </div>
              <div className="lg:col-span-7">
                <EditProfileForm
                  profile={profile}
                  userId={userId}
                  onSuccess={(updated) => setProfile(updated)}
                />
              </div>
            </motion.div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
            >
              <SkillsManager
                userId={userId}
                onSkillsUpdate={(skills) => {
                  setProfile((prev) => (prev ? { ...prev, skills } : prev));
                  fetchProfile();
                }}
              />
            </motion.div>
          )}

          {/* Portfolio Tab */}
          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
            >
              <PortfolioManager
                userId={userId}
                onItemsUpdate={(items) => setProfile({ ...profile, portfolioItems: items })}
              />
            </motion.div>
          )}

          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <ProfileBadges userId={userId} />
            </motion.div>
          )}

          {/* Availability Tab */}
          {activeTab === 'availability' && (
            <motion.div
              key="availability"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
            >
              <AvailabilitySettings
                userId={userId}
                initialHours={profile.availableHours}
                initialDays={profile.availableDays}
                onSuccess={(hours, days) =>
                  setProfile({ ...profile, availableHours: hours, availableDays: days })
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
