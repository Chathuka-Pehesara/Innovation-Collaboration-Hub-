'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Trophy,
  GitCommitHorizontal,
  Users,
  BarChart3,
  Clock,
  Flame,
  FileCode2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface CommitStats {
  streak: number;
  userId: string;
  userName: string;
  avatarUrl: string | null;
  commitCount: number;
  additions: number;
  deletions: number;
  filesChanged: number;
  lastCommitDate: string;
  rank: number;
}

interface WeeklyActivityDay {
  date: string;
  label: string;
  weekday: string;
  count: number;
}

interface CommitAnalytics {
  projectId: string;
  totalCommits: number;
  totalContributors: number;
  topContributors: CommitStats[];
  recentCommits: any[];
  weeklyActivity: WeeklyActivityDay[];
}

interface CommitRankingsProps {
  projectId: string;
}

const CONTRIBUTORS_PAGE_SIZE = 4;

export default function CommitRankings({ projectId }: CommitRankingsProps) {
  const [analytics, setAnalytics] = useState<CommitAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'rankings' | 'timeline' | 'heatmap'>('rankings');
  const [rankingsPage, setRankingsPage] = useState(1);

  useEffect(() => {
    const fetchCommitAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await api.get(`/commits/projects/${projectId}/commits/analytics`);
        setAnalytics(data);
        setRankingsPage(1);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setAnalytics(null);
          setError(null);
        } else {
          setError(err.response?.data?.error || 'Failed to load commit analytics');
        }
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchCommitAnalytics();
    }
  }, [projectId]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const formatTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) {
      return 'bg-amber-400/20 text-amber-700 border-amber-300';
    }
    if (rank === 2) {
      return 'bg-slate-200/80 text-slate-700 border-slate-300';
    }
    if (rank === 3) {
      return 'bg-orange-100 text-orange-800 border-orange-200';
    }
    return 'bg-[#EFF6FF] text-[#2563EB] border-blue-200/70';
  };

  const getHeatmapColor = (count: number, maxCount: number) => {
    if (count === 0) return 'bg-slate-100 text-slate-400 border border-slate-200';
    if (maxCount <= 1) return 'bg-[#2563EB] text-white border border-[#2563EB]';
    const ratio = count / maxCount;
    if (ratio >= 0.75) return 'bg-[#0B1F44] text-white border border-[#0B1F44]';
    if (ratio >= 0.5) return 'bg-[#2563EB] text-white border border-[#2563EB]';
    if (ratio >= 0.25) return 'bg-blue-300 text-[#0B1F44] border border-blue-300';
    return 'bg-[#EFF6FF] text-[#2563EB] border border-blue-200';
  };

  const heatmapData = analytics?.weeklyActivity || [];
  const heatmapRows: WeeklyActivityDay[][] = [];
  for (let i = 0; i < heatmapData.length; i += 7) {
    heatmapRows.push(heatmapData.slice(i, i + 7));
  }
  const maxHeatmapCount = Math.max(...heatmapData.map((day) => day.count), 1);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
        <div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-medium text-rose-700">
        {error}
      </div>
    );
  }

  if (!analytics || analytics.totalCommits === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        No commit data available
      </div>
    );
  }

  const totalPages = Math.max(
    1,
    Math.ceil(analytics.topContributors.length / CONTRIBUTORS_PAGE_SIZE)
  );
  const safePage = Math.min(rankingsPage, totalPages);
  const pagedContributors = analytics.topContributors.slice(
    (safePage - 1) * CONTRIBUTORS_PAGE_SIZE,
    safePage * CONTRIBUTORS_PAGE_SIZE
  );

  return (
    <div className="space-y-5">
      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-gradient-to-br from-[#081632] to-[#17397D] p-4 text-white shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              Total Commits
            </p>
            <p className="text-2xl font-extrabold !text-white mt-1 leading-none">
              {analytics.totalCommits.toLocaleString()}
            </p>
            <p className="text-[11px] text-blue-200/80 mt-1">Across repository</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
            <GitCommitHorizontal size={18} />
          </div>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Contributors
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F44] mt-1 leading-none">
              {analytics.totalContributors}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Active repo authors</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Users size={18} />
          </div>
        </div>
      </div>

      {/* Co Hub Pill Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('rankings')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'rankings'
              ? 'bg-[#0B1F44] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#0B1F44]'
          }`}
        >
          <Trophy size={13} />
          <span>Top Contributors</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('timeline')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'timeline'
              ? 'bg-[#0B1F44] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#0B1F44]'
          }`}
        >
          <Clock size={13} />
          <span>Recent Commits</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('heatmap')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'heatmap'
              ? 'bg-[#0B1F44] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#0B1F44]'
          }`}
        >
          <Flame size={13} />
          <span>Weekly Heatmap</span>
        </button>
      </div>

      {/* Tab 1: Compact Paginated Contributor Rankings */}
      {activeTab === 'rankings' && (
        <div className="space-y-3">
          {pagedContributors.length > 0 ? (
            <>
              <div className="space-y-2.5">
                {pagedContributors.map((contributor) => (
                  <div
                    key={contributor.userId}
                    className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] hover:bg-white hover:border-[#2563EB]/40 hover:shadow-sm px-4 py-3 transition-all flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl border text-xs font-extrabold flex items-center justify-center shrink-0 ${getRankBadgeStyle(
                          contributor.rank
                        )}`}
                      >
                        #{contributor.rank}
                      </span>

                      {contributor.avatarUrl ? (
                        <img
                          src={contributor.avatarUrl}
                          alt={contributor.userName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#0B1F44] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {contributor.userName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#0B1F44] truncate font-display">
                          {contributor.userName}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <FileCode2 size={11} className="text-[#2563EB]" />
                            {contributor.filesChanged} files
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} className="text-slate-400" />
                            {formatDate(contributor.lastCommitDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-3 py-1.5 rounded-xl bg-[#0B1F44] text-white text-center shrink-0">
                      <p className="text-sm font-extrabold !text-white leading-none">
                        {contributor.commitCount}
                      </p>
                      <p className="text-[9px] uppercase tracking-wider text-blue-200 mt-0.5">
                        commits
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-medium">
                    Page {safePage} of {totalPages} ({analytics.topContributors.length} contributors)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRankingsPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                      className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRankingsPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage === totalPages}
                      className="btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              No contributors recorded yet.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Recent Commits */}
      {activeTab === 'timeline' && (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {analytics.recentCommits.length > 0 ? (
            analytics.recentCommits.map((commit: any) => (
              <div
                key={commit.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {commit.avatarUrl ? (
                    <img
                      src={commit.avatarUrl}
                      alt={commit.userName}
                      className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#0B1F44] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {(commit.userName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B1F44] truncate">
                      {commit.message}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {commit.userName} &bull; {formatDate(commit.createdAt)} at{' '}
                      {formatTime(commit.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              No recent commits yet.
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Weekly Heatmap */}
      {activeTab === 'heatmap' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Last 5 weeks commit activity</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200" />
              <span className="w-3 h-3 rounded bg-[#EFF6FF] border border-blue-200" />
              <span className="w-3 h-3 rounded bg-blue-300" />
              <span className="w-3 h-3 rounded bg-[#2563EB]" />
              <span className="w-3 h-3 rounded bg-[#0B1F44]" />
              <span>More</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {heatmapRows.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-cols-7 gap-1.5">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.label}: ${day.count} commit${day.count === 1 ? '' : 's'}`}
                    className={`h-8 rounded-lg flex items-center justify-center text-[10px] font-bold ${getHeatmapColor(
                      day.count,
                      maxHeatmapCount
                    )}`}
                  >
                    {day.count > 0 ? day.count : ''}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
