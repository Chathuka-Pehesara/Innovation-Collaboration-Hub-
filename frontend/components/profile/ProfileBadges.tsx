'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Star,
  Shield,
  Medal,
  Trophy,
  Sparkles,
  LayoutGrid,
  GitBranch,
  Calendar,
  X,
  CheckCircle2,
} from 'lucide-react';
import { getProfileBadges } from '@/lib/api/profileApi';

interface Badge {
  id: string;
  name: string;
  description: string;
  tier: string;
  icon: string;
  awardedAt: string;
}

interface ProfileBadgesProps {
  userId: string;
}

const TIER_ORDER: Record<string, number> = {
  platinum: 0,
  gold: 1,
  silver: 2,
  bronze: 3,
};

type ViewMode = 'wall' | 'tracks';

function extractSkillGroup(name: string): string {
  const cleaned = name
    .replace(/\b(platinum|gold|silver|bronze)\b/gi, '')
    .replace(/[-_:]+$/g, '')
    .trim();
  return cleaned || name;
}

export default function ProfileBadges({ userId }: ProfileBadgesProps) {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('wall');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const data = await getProfileBadges(userId);
        setBadges(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to fetch badges', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
  }, [userId]);

  const getTierConfig = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'platinum':
        return {
          label: 'Platinum',
          surface: 'bg-gradient-to-b from-sky-50/70 to-white border-sky-300/80',
          medallion: 'bg-gradient-to-br from-[#081632] via-[#1D4ED8] to-sky-400 text-white shadow-sky-500/25',
          ring: 'ring-4 ring-sky-200/70',
          pill: 'bg-sky-100 text-sky-800 border-sky-200',
          railFill: 'bg-sky-500',
          Icon: Trophy,
        };
      case 'gold':
        return {
          label: 'Gold',
          surface: 'bg-gradient-to-b from-amber-50/60 to-white border-amber-300/80',
          medallion: 'bg-gradient-to-br from-amber-500 via-yellow-400 to-amber-600 text-[#081632] shadow-amber-500/25',
          ring: 'ring-4 ring-amber-200/70',
          pill: 'bg-amber-100 text-amber-800 border-amber-200',
          railFill: 'bg-amber-400',
          Icon: Star,
        };
      case 'silver':
        return {
          label: 'Silver',
          surface: 'bg-gradient-to-b from-slate-50 to-white border-slate-300/90',
          medallion: 'bg-gradient-to-br from-slate-500 via-slate-300 to-slate-500 text-white shadow-slate-400/25',
          ring: 'ring-4 ring-slate-200/80',
          pill: 'bg-slate-200/80 text-slate-700 border-slate-300',
          railFill: 'bg-slate-400',
          Icon: Shield,
        };
      case 'bronze':
      default:
        return {
          label: 'Bronze',
          surface: 'bg-gradient-to-b from-orange-50/45 to-white border-orange-200/90',
          medallion: 'bg-gradient-to-br from-amber-700 via-orange-500 to-amber-800 text-white shadow-orange-500/20',
          ring: 'ring-4 ring-orange-100',
          pill: 'bg-orange-100 text-orange-800 border-orange-200',
          railFill: 'bg-orange-500',
          Icon: Medal,
        };
    }
  };

  const sortedBadges = useMemo(() => {
    return [...badges].sort((a, b) => {
      const rankA = TIER_ORDER[a.tier.toLowerCase()] ?? 9;
      const rankB = TIER_ORDER[b.tier.toLowerCase()] ?? 9;
      if (rankA !== rankB) return rankA - rankB;
      return new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime();
    });
  }, [badges]);

  const tierCounts = useMemo(() => {
    const counts: Record<string, number> = { platinum: 0, gold: 0, silver: 0, bronze: 0 };
    for (const b of badges) {
      const key = b.tier.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [badges]);

  const filteredBadges = useMemo(() => {
    if (tierFilter === 'ALL') return sortedBadges;
    return sortedBadges.filter((b) => b.tier.toLowerCase() === tierFilter);
  }, [sortedBadges, tierFilter]);

  const skillTracks = useMemo(() => {
    const groups = new Map<string, Badge[]>();
    for (const b of sortedBadges) {
      const key = extractSkillGroup(b.name);
      const list = groups.get(key) || [];
      list.push(b);
      groups.set(key, list);
    }
    return Array.from(groups.entries()).map(([skill, items]) => ({
      skill,
      items,
      highestTier: items[0]?.tier || 'bronze',
    }));
  }, [sortedBadges]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-56 rounded-3xl bg-white border border-slate-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (badges.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-14 text-center shadow-xs space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
          <Award className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-[#0B1F44] font-display">No Achievements Yet</h3>
        <p className="text-slate-500 text-sm max-w-md mx-auto">
          Complete skill assessments and collaborate on projects to unlock Bronze, Silver, Gold, and Platinum honors.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Trophy Showcase Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-6 md:p-7 text-white shadow-md">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute -right-4 -bottom-4 w-44 h-auto opacity-[0.11] pointer-events-none select-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ rotate: -8, scale: 0.9 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0"
            >
              <Trophy className="w-7 h-7" />
            </motion.div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Trophy Showcase
              </span>
              <h2 className="text-2xl font-extrabold !text-white font-display tracking-tight">
                {badges.length} Earned Achievements
              </h2>
              <p className="text-xs text-blue-100/80 mt-0.5">
                Across {skillTracks.length} skill {skillTracks.length === 1 ? 'track' : 'tracks'} — click any trophy to inspect details.
              </p>
            </div>
          </div>

          {/* View Mode Toggle: Trophy Wall vs Skill Tracks */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('wall')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'wall'
                  ? 'bg-white text-[#0B1F44] shadow-xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <LayoutGrid size={14} />
              <span>Trophy Wall</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tracks')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'tracks'
                  ? 'bg-white text-[#0B1F44] shadow-xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <GitBranch size={14} />
              <span>Skill Tracks ({skillTracks.length})</span>
            </button>
          </div>
        </div>

        {/* Tier Filter Bar */}
        {viewMode === 'wall' && (
          <div className="relative z-10 flex flex-wrap items-center gap-2 pt-5 mt-5 border-t border-white/15">
            {(
              [
                { key: 'ALL', label: `All (${badges.length})` },
                ...(['platinum', 'gold', 'silver', 'bronze'] as const)
                  .filter((t) => tierCounts[t] > 0)
                  .map((t) => ({
                    key: t,
                    label: `${getTierConfig(t).label} (${tierCounts[t]})`,
                  })),
              ] as Array<{ key: string; label: string }>
            ).map((pill) => {
              const active = tierFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setTierFilter(pill.key)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#0B1F44]' : 'text-blue-100 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="achievementTierPill"
                      transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
                      className="absolute inset-0 rounded-full bg-white shadow-xs -z-10"
                    />
                  )}
                  <span className="relative z-10">{pill.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* View 1: Animated Trophy Wall */}
      {viewMode === 'wall' && (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredBadges.map((badge, idx) => {
              const config = getTierConfig(badge.tier);
              const Icon = config.Icon;

              return (
                <motion.button
                  key={badge.id}
                  type="button"
                  layout
                  initial={{ opacity: 0, scale: 0.92, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.035, 0.28),
                    layout: { type: 'spring', stiffness: 260, damping: 24 },
                  }}
                  onClick={() => setSelectedBadge(badge)}
                  className={`group relative text-left rounded-3xl border-2 ${config.surface} p-5 shadow-xs hover:shadow-xl transition-shadow overflow-hidden cursor-pointer flex flex-col justify-between gap-4`}
                >
                  {/* Subtle Sheen Sweep on Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                  />

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl ${config.medallion} ${config.ring} shadow-md flex items-center justify-center transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${config.pill}`}
                    >
                      {config.label}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <h4 className="text-base font-extrabold text-[#0B1F44] font-display leading-snug">
                      {badge.name}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Calendar size={12} className="text-slate-400" />
                      {new Date(badge.awardedAt).toLocaleDateString()}
                    </span>
                    <span className="font-semibold text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity">
                      Inspect →
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* View 2: Grouped Skill Mastery Tracks */}
      {viewMode === 'tracks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {skillTracks.map((track, idx) => {
            const topCfg = getTierConfig(track.highestTier);
            const TopIcon = topCfg.Icon;
            const tiersEarned = new Set(track.items.map((i) => i.tier.toLowerCase()));
            const steps: Array<'bronze' | 'silver' | 'gold' | 'platinum'> = [
              'bronze',
              'silver',
              'gold',
              'platinum',
            ];

            return (
              <motion.div
                key={track.skill}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.05, 0.3), duration: 0.25 }}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-all space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl ${topCfg.medallion} ${topCfg.ring} flex items-center justify-center shrink-0`}
                    >
                      <TopIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-extrabold text-[#0B1F44] truncate font-display">
                        {track.skill}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {track.items.length} tier{track.items.length !== 1 ? 's' : ''} unlocked
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase border ${topCfg.pill}`}
                  >
                    Highest: {topCfg.label}
                  </span>
                </div>

                {/* Progression Rail */}
                <div className="grid grid-cols-4 gap-2">
                  {steps.map((step) => {
                    const earnedBadge = track.items.find(
                      (i) => i.tier.toLowerCase() === step
                    );
                    const stepCfg = getTierConfig(step);
                    const unlocked = tiersEarned.has(step);

                    return (
                      <button
                        key={step}
                        type="button"
                        disabled={!earnedBadge}
                        onClick={() => earnedBadge && setSelectedBadge(earnedBadge)}
                        className={`rounded-2xl p-2.5 border text-center transition-all ${
                          unlocked
                            ? `${stepCfg.surface} hover:shadow-sm cursor-pointer`
                            : 'bg-slate-50/80 border-slate-200/60 opacity-45 cursor-default'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#0B1F44]">
                          {unlocked && <CheckCircle2 size={12} className="text-emerald-600" />}
                          <span>{stepCfg.label}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-200/80 mt-2 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: unlocked ? '100%' : '0%' }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className={`h-full rounded-full ${stepCfg.railFill}`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Trophy Spotlight Modal */}
      <AnimatePresence>
        {selectedBadge && (() => {
          const cfg = getTierConfig(selectedBadge.tier);
          const Icon = cfg.Icon;
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBadge(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/65 backdrop-blur-xs"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 10 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden"
              >
                <div className="relative bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 text-center text-white">
                  <button
                    type="button"
                    onClick={() => setSelectedBadge(null)}
                    className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                  <motion.div
                    initial={{ scale: 0.7, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 14 }}
                    className={`w-20 h-20 rounded-3xl ${cfg.medallion} mx-auto flex items-center justify-center shadow-xl border-4 border-white/20`}
                  >
                    <Icon className="w-10 h-10" />
                  </motion.div>
                  <span
                    className={`inline-block mt-4 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${cfg.pill}`}
                  >
                    {cfg.label} Honor
                  </span>
                  <h3 className="text-xl font-extrabold !text-white font-display mt-2">
                    {selectedBadge.name}
                  </h3>
                </div>

                <div className="p-6 space-y-4 text-center">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedBadge.description}
                  </p>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-slate-200 text-xs text-slate-500 font-medium">
                    <Calendar size={13} className="text-[#2563EB]" />
                    <span>Awarded on {new Date(selectedBadge.awardedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
