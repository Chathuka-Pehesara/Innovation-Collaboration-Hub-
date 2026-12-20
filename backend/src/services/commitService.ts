/**
 * @file        commitService.ts
 * @description Service for managing and tracking project commits
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Calculate consecutive days with at least one commit
 */
const calculateStreak = (commits: any[]): number => {
  if (!commits.length) return 0;

  // Sort commits by date descending (newest first)
  const sorted = commits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Group commits by date (YYYY-MM-DD)
  const dateSet = new Set<string>();
  sorted.forEach(c => {
    const date = new Date(c.createdAt);
    const dateStr = date.toISOString().split('T')[0];
    dateSet.add(dateStr);
  });

  // Convert to sorted array
  const dates = Array.from(dateSet).sort().reverse(); // Newest first
  
  if (dates.length === 0) return 0;

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  
  // Count backward from today
  for (let i = 0; i < 365; i++) {
    const dateStr = currentDate.toISOString().split('T')[0];
    
    if (dates.includes(dateStr)) {
      streak++;
    } else {
      break; // Streak broken
    }
    
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
};

export interface CommitStats {
  userId: string;
  userName: string;
  avatarUrl: string | null;
  commitCount: number;
  additions: number;
  deletions: number;
  filesChanged: number;
  lastCommitDate: Date;
  rank: number;
  streak: number;
}

export interface WeeklyActivityDay {
  date: string;
  label: string;
  weekday: string;
  count: number;
}

export interface CommitAnalytics {
  projectId: string;
  totalCommits: number;
  totalContributors: number;
  topContributors: CommitStats[];
  recentCommits: any[];
  weeklyActivity: WeeklyActivityDay[];
}

/**
 * Log a new commit for a project
 */
export const logCommit = async (
  projectId: string,
  userId: string,
  message: string,
  filesChanged: number = 1,
  additions: number = 0,
  deletions: number = 0
) => {
  try {
    const commit = await prisma.commit.create({
      data: {
        projectId,
        userId,
        message,
        filesChanged,
        additions,
        deletions,
      },
    });
    return commit;
  } catch (error) {
    console.error('Error logging commit:', error);
    throw error;
  }
};

/**
 * Get commit rankings for a project (top contributors)
 */
export const getCommitRankings = async (projectId: string): Promise<CommitStats[]> => {
  try {
    const stats = await prisma.commit.groupBy({
      by: ['userId'],
      where: { projectId },
      _count: {
        id: true,
      },
      _sum: {
        additions: true,
        deletions: true,
        filesChanged: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    // 🚀 PERFORMANCE FIX: Batch fetch all users in single query (not N queries)
    const userIds = stats.map(s => s.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, avatarUrl: true }
    });
    const userMap = new Map(users.map(u => [u.id, u]));

    // Get most recent commit for each user - batch query
    const lastCommits = await prisma.commit.findMany({
      where: {
        projectId,
        userId: { in: userIds },
      },
      select: { userId: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      distinct: ['userId'],
    });
    const lastCommitMap = new Map(lastCommits.map(c => [c.userId, c.createdAt]));

    // Fetch all commits for streak calculation
    const allCommits = await prisma.commit.findMany({
      where: {
        projectId,
        userId: { in: userIds },
      },
      select: { userId: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    // Group commits by userId for streak calculation
    const commitsByUser = new Map<string, any[]>();
    allCommits.forEach(c => {
      if (!commitsByUser.has(c.userId)) {
        commitsByUser.set(c.userId, []);
      }
      commitsByUser.get(c.userId)!.push(c);
    });

    // Build rankings with user info and streak
    const rankings: CommitStats[] = stats.map((stat, index) => {
      const user = userMap.get(stat.userId);
      const userCommits = commitsByUser.get(stat.userId) || [];
      const streak = calculateStreak(userCommits);

      return {
        userId: stat.userId,
        userName: user?.name || 'Unknown User',
        avatarUrl: user?.avatarUrl || null,
        commitCount: stat._count.id,
        additions: stat._sum.additions || 0,
        deletions: stat._sum.deletions || 0,
        filesChanged: stat._sum.filesChanged || 0,
        lastCommitDate: lastCommitMap.get(stat.userId) || new Date(),
        rank: index + 1,
        streak,
      };
    });

    return rankings;
  } catch (error) {
    console.error('Error getting commit rankings:', error);
    throw error;
  }
};

/**
 * Get a weekly heatmap for project activity across the last 5 weeks
 */
export const getWeeklyActivity = async (
  projectId: string,
  weeks: number = 5
): Promise<WeeklyActivityDay[]> => {
  try {
    const totalDays = weeks * 7;
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (totalDays - 1));

    const commits = await prisma.commit.findMany({
      where: {
        projectId,
        createdAt: { gte: startDate },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const countsByDay = new Map<string, number>();
    commits.forEach(commit => {
      const date = new Date(commit.createdAt);
      const dayKey = date.toISOString().split('T')[0];
      countsByDay.set(dayKey, (countsByDay.get(dayKey) || 0) + 1);
    });

    const result: WeeklyActivityDay[] = [];

    for (let i = 0; i < totalDays; i++) {
      const current = new Date(startDate);
      current.setDate(startDate.getDate() + i);

      const isoDate = current.toISOString().split('T')[0];
      const count = countsByDay.get(isoDate) || 0;

      result.push({
        date: isoDate,
        label: current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weekday: current.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
      });
    }

    return result;
  } catch (error) {
    console.error('Error getting weekly activity:', error);
    throw error;
  }
};

/**
 * Parse owner and repo name from a GitHub URL.
 */
function parseGitHubRepo(url?: string | null): { owner: string; repo: string } | null {
  if (!url) return null;
  const match = url.match(/github\.com\/([^/\s]+)\/([^/\s?#]+)/i);
  if (!match) return null;
  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/i, ''),
  };
}

/**
 * Fetch live commit analytics from a public GitHub repository.
 */
async function fetchGitHubCommitAnalytics(
  projectId: string,
  githubUrl: string
): Promise<CommitAnalytics | null> {
  const parsed = parseGitHubRepo(githubUrl);
  if (!parsed) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'CoHub-Innovation-Platform',
    };

    const [commitsResp, contributorsResp] = await Promise.all([
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/commits?per_page=100`,
        { headers, signal: controller.signal }
      ),
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/contributors?per_page=100`,
        { headers, signal: controller.signal }
      ),
    ]);
    clearTimeout(timeout);

    if (!commitsResp.ok) return null;
    const rawCommits: any[] = (await commitsResp.json()) as any[];
    if (!Array.isArray(rawCommits) || rawCommits.length === 0) return null;

    const rawContributors: any[] = contributorsResp.ok
      ? ((await contributorsResp.json()) as any[])
      : [];

    const byAuthor = new Map<
      string,
      {
        userId: string;
        userName: string;
        avatarUrl: string | null;
        commits: { createdAt: string }[];
        lastCommitDate: Date;
      }
    >();

    const recentCommits = rawCommits.slice(0, 10).map((item) => {
      const authorName =
        item.commit?.author?.name || item.author?.login || 'GitHub Contributor';
      const avatarUrl = item.author?.avatar_url || null;
      const dateStr = item.commit?.author?.date || new Date().toISOString();
      return {
        id: item.sha,
        userId: item.author?.login || authorName,
        userName: authorName,
        avatarUrl,
        message: (item.commit?.message || '').split('\n')[0] || 'Commit',
        filesChanged: 1,
        additions: 0,
        deletions: 0,
        createdAt: dateStr,
      };
    });

    const countsByDay = new Map<string, number>();

    for (const item of rawCommits) {
      const loginOrEmail =
        item.author?.login ||
        item.commit?.author?.email ||
        item.commit?.author?.name ||
        'contributor';
      const userName =
        item.commit?.author?.name || item.author?.login || 'GitHub Contributor';
      const avatarUrl = item.author?.avatar_url || null;
      const dateStr = item.commit?.author?.date || new Date().toISOString();
      const dateObj = new Date(dateStr);
      const dayKey = dateObj.toISOString().split('T')[0];

      countsByDay.set(dayKey, (countsByDay.get(dayKey) || 0) + 1);

      const existing = byAuthor.get(loginOrEmail);
      if (existing) {
        existing.commits.push({ createdAt: dateStr });
        if (dateObj > existing.lastCommitDate) existing.lastCommitDate = dateObj;
      } else {
        byAuthor.set(loginOrEmail, {
          userId: loginOrEmail,
          userName,
          avatarUrl,
          commits: [{ createdAt: dateStr }],
          lastCommitDate: dateObj,
        });
      }
    }

    const hubUsers = await prisma.user.findMany({
      where: {
        OR: [
          { githubUsername: { not: null } },
          { githubUrl: { not: null } },
        ],
      },
      select: { id: true, name: true, avatarUrl: true, githubUsername: true, githubUrl: true },
    });

    const ghLoginToHubUser = new Map<string, { id: string; name: string; avatarUrl: string | null }>();
    for (const u of hubUsers) {
      if (u.githubUsername) {
        ghLoginToHubUser.set(u.githubUsername.toLowerCase(), u);
      }
      if (u.githubUrl) {
        const m = u.githubUrl.match(/github\.com\/([^/\s?#]+)/i);
        if (m?.[1]) {
          ghLoginToHubUser.set(m[1].toLowerCase(), u);
        }
      }
    }

    // Merge lifetime contribution counts from /contributors when available
    const lifetimeContributors = Array.isArray(rawContributors) && rawContributors.length > 0
      ? rawContributors.map((c) => {
          const login = c.login || 'contributor';
          const recentEntry = byAuthor.get(login);
          return {
            userId: login,
            userName: recentEntry?.userName || login,
            avatarUrl: c.avatar_url || recentEntry?.avatarUrl || null,
            commitCount: Number(c.contributions) || recentEntry?.commits.length || 0,
            commits: recentEntry?.commits || [],
            lastCommitDate: recentEntry?.lastCommitDate || new Date(),
          };
        })
      : Array.from(byAuthor.values()).map((entry) => ({
          userId: entry.userId,
          userName: entry.userName,
          avatarUrl: entry.avatarUrl,
          commitCount: entry.commits.length,
          commits: entry.commits,
          lastCommitDate: entry.lastCommitDate,
        }));

    const totalLifetimeCommits =
      Array.isArray(rawContributors) && rawContributors.length > 0
        ? rawContributors.reduce((sum, c) => sum + (Number(c.contributions) || 0), 0)
        : rawCommits.length;

    const topContributors: CommitStats[] = lifetimeContributors
      .sort((a, b) => b.commitCount - a.commitCount)
      .slice(0, 10)
      .map((entry, idx) => {
        const matchedUser = ghLoginToHubUser.get(entry.userId.toLowerCase());
        return {
          userId: matchedUser?.id || entry.userId,
          userName: matchedUser?.name || entry.userName,
          avatarUrl: matchedUser?.avatarUrl || entry.avatarUrl,
          commitCount: entry.commitCount,
          additions: 0,
          deletions: 0,
          filesChanged: entry.commitCount,
          lastCommitDate: entry.lastCommitDate,
          rank: idx + 1,
          streak: calculateStreak(entry.commits),
        };
      });

    // Build 5-week activity heatmap
    const totalDays = 35;
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (totalDays - 1));
    const weeklyActivity: WeeklyActivityDay[] = [];
    for (let i = 0; i < totalDays; i++) {
      const current = new Date(startDate);
      current.setDate(startDate.getDate() + i);
      const isoDate = current.toISOString().split('T')[0];
      weeklyActivity.push({
        date: isoDate,
        label: current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weekday: current.toLocaleDateString('en-US', { weekday: 'short' }),
        count: countsByDay.get(isoDate) || 0,
      });
    }

    return {
      projectId,
      totalCommits: totalLifetimeCommits,
      totalContributors: lifetimeContributors.length,
      topContributors,
      recentCommits,
      weeklyActivity,
    };
  } catch {
    return null;
  }
}

/**
 * Get detailed analytics for a project
 */
export const getProjectCommitAnalytics = async (projectId: string): Promise<CommitAnalytics> => {
  try {
    // Get total commits
    const totalCommits = await prisma.commit.count({
      where: { projectId },
    });

    // If no local commits logged yet, try fetching live analytics from the project's GitHub repo
    if (totalCommits === 0) {
      const rows = await prisma.$queryRaw<Array<{ githubUrl: string | null }>>`
        SELECT "githubUrl" FROM "Project" WHERE id = ${projectId} LIMIT 1
      `;
      const githubUrl = rows[0]?.githubUrl;

      if (githubUrl) {
        const ghAnalytics = await fetchGitHubCommitAnalytics(projectId, githubUrl);
        if (ghAnalytics) {
          return ghAnalytics;
        }
      }
    }

    // Get unique contributors
    const contributors = await prisma.commit.findMany({
      where: { projectId },
      distinct: ['userId'],
      select: { userId: true },
    });

    // Get top contributors with stats
    const topContributors = await getCommitRankings(projectId);

    // Get recent commits with user info
    const recentCommitsRaw = await prisma.commit.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        userId: true,
        message: true,
        filesChanged: true,
        additions: true,
        deletions: true,
        createdAt: true,
      },
    });

    // Batch fetch user info for recent commits
    const userIds = recentCommitsRaw.map(c => c.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, avatarUrl: true }
    });
    const userMap = new Map(users.map(u => [u.id, u]));

    // Enrich recent commits with user info
    const recentCommits = recentCommitsRaw.map(commit => ({
      ...commit,
      userName: userMap.get(commit.userId)?.name || 'Unknown User',
      avatarUrl: userMap.get(commit.userId)?.avatarUrl || null,
    }));

    const weeklyActivity = await getWeeklyActivity(projectId);

    return {
      projectId,
      totalCommits,
      totalContributors: contributors.length,
      topContributors: topContributors.slice(0, 10), // Top 10 contributors
      recentCommits,
      weeklyActivity,
    };
  } catch (error) {
    console.error('Error getting commit analytics:', error);
    throw error;
  }
};

/**
 * Get user's commit stats across a project
 */
export const getUserCommitStats = async (
  projectId: string,
  userId: string
): Promise<CommitStats | null> => {
  try {
    const stats = await prisma.commit.groupBy({
      by: ['userId'],
      where: { projectId, userId },
      _count: {
        id: true,
      },
      _sum: {
        additions: true,
        deletions: true,
        filesChanged: true,
      },
    });

    if (stats.length === 0) return null;

    const stat = stats[0];
    const lastCommit = await prisma.commit.findFirst({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });

    // Fetch user info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, avatarUrl: true }
    });

    // Get user's rank and streak
    const rankings = await getCommitRankings(projectId);
    const userRank = rankings.find((r) => r.userId === userId)?.rank || 0;
    const userStreak = rankings.find((r) => r.userId === userId)?.streak || 0;

    return {
      userId,
      userName: user?.name || 'Unknown User',
      avatarUrl: user?.avatarUrl || null,
      commitCount: stat._count.id,
      additions: stat._sum.additions || 0,
      deletions: stat._sum.deletions || 0,
      filesChanged: stat._sum.filesChanged || 0,
      lastCommitDate: lastCommit?.createdAt || new Date(),
      rank: userRank,
      streak: userStreak,
    };
  } catch (error) {
    console.error('Error getting user commit stats:', error);
    throw error;
  }
};

/**
 * Get commit activity timeline for a project
 */
export const getCommitTimeline = async (
  projectId: string,
  days: number = 30
): Promise<any[]> => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const commits = await prisma.commit.findMany({
      where: {
        projectId,
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        userId: true,
        message: true,
        filesChanged: true,
        additions: true,
        deletions: true,
        createdAt: true,
      },
    });

    return commits;
  } catch (error) {
    console.error('Error getting commit timeline:', error);
    throw error;
  }
};
