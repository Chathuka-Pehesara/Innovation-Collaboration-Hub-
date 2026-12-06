'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Target,
  CheckCircle2,
  Lock,
  Calendar,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getProfileAchievements } from '@/lib/api/profileApi';
import AchievementEmblem from '@/components/ui/AchievementEmblem';

interface EarnedAchievement {
  id: string;
  name: string;
  description: string;
  tier: string;
  icon: string;
  category?: string;
  awardedAt: string;
}

interface AchievementTask {
  id: string;
  title: string;
  description: string;
  category: string;
  emblem: string;
  current: number;
  target: number;
  unlocked: boolean;
  rewardHint: string;
}

interface ProfileBadgesProps {
  userId: string;
}

type AchievementsTab = 'earned' | 'tasks';

const EARNED_PAGE_SIZE = 6;
const TASKS_PAGE_SIZE = 4;

export default function ProfileBadges({ userId }: ProfileBadgesProps) {
  const [badges, setBadges] = useState<EarnedAchievement[]>([]);
  const [tasks, setTasks] = useState<AchievementTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AchievementsTab>('earned');
  const [earnedPage, setEarnedPage] = useState(1);
  const [tasksPage, setTasksPage] = useState(1);
  const [selected, setSelected] = useState<EarnedAchievement | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await getProfileAchievements(userId);
        setBadges(Array.isArray(res.badges) ? res.badges : []);
        setTasks(Array.isArray(res.tasks) ? res.tasks : []);
      } catch (err) {
        console.error('Failed to fetch achievements', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-36 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-3xl bg-white border border-slate-200/80 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const unlockedTasksCount = tasks.filter((t) => t.unlocked).length;
  const totalTasksCount = tasks.length || 1;
  const overallPercent = Math.round((unlockedTasksCount / totalTasksCount) * 100);

  // Order tasks: in-progress first, then unlocked
  const orderedTasks = [...tasks].sort((a, b) => Number(a.unlocked) - Number(b.unlocked));

  const earnedTotalPages = Math.max(1, Math.ceil(badges.length / EARNED_PAGE_SIZE));
  const safeEarnedPage = Math.min(earnedPage, earnedTotalPages);
  const pagedBadges = badges.slice(
    (safeEarnedPage - 1) * EARNED_PAGE_SIZE,
    safeEarnedPage * EARNED_PAGE_SIZE
  );

  const tasksTotalPages = Math.max(1, Math.ceil(orderedTasks.length / TASKS_PAGE_SIZE));
  const safeTasksPage = Math.min(tasksPage, tasksTotalPages);
  const pagedTasks = orderedTasks.slice(
    (safeTasksPage - 1) * TASKS_PAGE_SIZE,
    safeTasksPage * TASKS_PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      {/* Top Showcase Summary Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-6 md:p-7 text-white shadow-md">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          style={{ opacity: 0.08 }}
          className="hidden sm:block absolute left-1/2 -translate-x-1/2 -bottom-6 w-48 h-auto pointer-events-none select-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-amber-400/20 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-200">
                <Sparkles size={12} className="text-amber-300" />
                Achievements &amp; Quests
              </span>
              <h2 className="text-2xl font-extrabold !text-white font-display">
                {badges.length} Earned Honor{badges.length === 1 ? '' : 's'}
              </h2>
              <p className="text-xs text-blue-100/90 mt-0.5 max-w-lg">
                Unlock system milestone badges and reach Platinum (800 XP) in any skill for a Platinum Master crest.
              </p>
            </div>
          </div>

          {/* High-Contrast Progress Card */}
          <div className="w-full lg:w-72 rounded-2xl bg-[#081632]/85 border border-white/25 backdrop-blur-md p-4 space-y-2.5 shrink-0 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-white">Milestone Completion</span>
              <span className="text-amber-300">{overallPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${overallPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-[#60A5FA]"
              />
            </div>
            <p className="text-[11px] text-blue-100 font-medium">
              {unlockedTasksCount} of {tasks.length} milestone quests completed
            </p>
          </div>
        </div>
      </div>

      {/* Creative Pill Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('earned')}
            className={`relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'earned' ? 'text-white' : 'text-slate-600 hover:text-[#0B1F44]'
            }`}
          >
            {activeTab === 'earned' && (
              <motion.span
                layoutId="achievementsSubTab"
                transition={{ type: 'spring', bounce: 0.22, duration: 0.4 }}
                className="absolute inset-0 rounded-xl bg-[#0B1F44] shadow-xs"
              />
            )}
            <Trophy size={15} className="relative z-10" />
            <span className="relative z-10">Earned Achievements</span>
            <span
              className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'earned'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#EFF6FF] text-[#2563EB]'
              }`}
            >
              {badges.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'tasks' ? 'text-white' : 'text-slate-600 hover:text-[#0B1F44]'
            }`}
          >
            {activeTab === 'tasks' && (
              <motion.span
                layoutId="achievementsSubTab"
                transition={{ type: 'spring', bounce: 0.22, duration: 0.4 }}
                className="absolute inset-0 rounded-xl bg-[#0B1F44] shadow-xs"
              />
            )}
            <Target size={15} className="relative z-10" />
            <span className="relative z-10">Achievement Tasks &amp; Progress</span>
            <span
              className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'tasks'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {unlockedTasksCount}/{tasks.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'earned' ? (
          <motion.div
            key="earned"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5"
          >
            {badges.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-300 p-12 text-center space-y-2">
                <Lock className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-[#0B1F44]">No achievements unlocked yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Switch to <strong>Achievement Tasks &amp; Progress</strong> to see what quests you can complete next.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pagedBadges.map((badge, idx) => (
                    <motion.button
                      key={badge.id}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                      whileHover={{ y: -4 }}
                      onClick={() => setSelected(badge)}
                      className="group relative text-left rounded-2xl border border-slate-200/80 bg-[#F8FAFC] hover:bg-white hover:border-[#2563EB]/50 hover:shadow-lg p-5 transition-all cursor-pointer overflow-hidden flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <AchievementEmblem emblem={badge.icon} size={52} />
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#0B1F44]">
                          {badge.category || badge.tier}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-extrabold text-[#0B1F44] font-display leading-snug">
                          {badge.name}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {badge.description}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Calendar size={12} className="text-slate-400" />
                          {new Date(badge.awardedAt).toLocaleDateString()}
                        </span>
                        <span className="font-bold text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity">
                          Inspect →
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {earnedTotalPages > 1 && (
                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    <span className="text-xs text-slate-500 font-medium">
                      Page {safeEarnedPage} of {earnedTotalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEarnedPage((p) => Math.max(1, p - 1))}
                        disabled={safeEarnedPage === 1}
                        className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                      >
                        <ChevronLeft size={14} />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEarnedPage((p) => Math.min(earnedTotalPages, p + 1))}
                        disabled={safeEarnedPage === earnedTotalPages}
                        className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                      >
                        <span>Next</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tasks"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pagedTasks.map((task, idx) => {
                const pct = Math.min(100, Math.round((task.current / task.target) * 100));
                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                    className={`rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                      task.unlocked
                        ? 'bg-emerald-50/45 border-emerald-200/90'
                        : 'bg-[#F8FAFC] border-slate-200/80 hover:border-[#2563EB]/45'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <AchievementEmblem
                        emblem={task.emblem}
                        size={48}
                        locked={!task.unlocked}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <h4 className="text-sm font-extrabold text-[#0B1F44] font-display">
                              {task.title}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                              {task.category}
                            </span>
                          </div>
                          {task.unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold shrink-0">
                              <CheckCircle2 size={11} />
                              Done
                            </span>
                          ) : (
                            <span className="text-xs font-extrabold text-[#2563EB] shrink-0">
                              {task.current} / {task.target}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {task.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="h-2.5 w-full rounded-full bg-slate-200/90 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, delay: 0.1 }}
                          className={`h-full rounded-full ${
                            task.unlocked
                              ? 'bg-emerald-500'
                              : 'bg-gradient-to-r from-[#0B1F44] to-[#2563EB]'
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>{task.rewardHint}</span>
                        <span className="text-[#0B1F44] font-bold">{pct}%</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {tasksTotalPages > 1 && (
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-xs text-slate-500 font-medium">
                  Page {safeTasksPage} of {tasksTotalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTasksPage((p) => Math.max(1, p - 1))}
                    disabled={safeTasksPage === 1}
                    className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTasksPage((p) => Math.min(tasksTotalPages, p + 1))}
                    disabled={safeTasksPage === tasksTotalPages}
                    className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inspect Earned Achievement Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/65 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden"
            >
              <div className="relative bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 text-center text-white">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
                <div className="flex justify-center">
                  <AchievementEmblem emblem={selected.icon} size={76} />
                </div>
                <span className="inline-block mt-3 px-3 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-extrabold uppercase tracking-wider text-blue-100">
                  {selected.category || selected.tier}
                </span>
                <h3 className="text-xl font-extrabold !text-white font-display mt-2">
                  {selected.name}
                </h3>
              </div>

              <div className="p-6 text-center space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">{selected.description}</p>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-slate-200 text-xs text-slate-500 font-medium">
                  <Calendar size={13} className="text-[#2563EB]" />
                  <span>Unlocked {new Date(selected.awardedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
