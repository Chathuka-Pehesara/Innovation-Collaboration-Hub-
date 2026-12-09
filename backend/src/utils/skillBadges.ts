import { BadgeTier, SkillLevel, TaskStatus } from '@prisma/client';
import prisma from '../lib/prisma';

export const PLATINUM_SKILL_XP = 800;
export const XP_PER_USER_LEVEL = 100;

export interface AchievementTaskItem {
  id: string;
  title: string;
  description: string;
  category: 'Skills' | 'Teamwork' | 'Delivery' | 'Portfolio';
  emblem: string;
  current: number;
  target: number;
  unlocked: boolean;
  rewardHint: string;
}

/**
 * Calculates overall user level from total XP (100 XP per level, starting at Level 1).
 */
export function calculateUserLevel(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_USER_LEVEL) + 1;
}

/**
 * Increments a user's total XP and automatically levels them up if they cross a threshold.
 */
export async function awardUserXpAndSyncLevel(userId: string, xpDelta: number): Promise<void> {
  if (!userId || xpDelta <= 0) return;
  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: xpDelta } },
      select: { xp: true, level: true },
    });

    const computedLevel = calculateUserLevel(updated.xp);
    if (computedLevel > updated.level) {
      await prisma.user.update({
        where: { id: userId },
        data: { level: computedLevel },
      });
    }
  } catch {
    // Non-fatal if user record update fails
  }
}

/**
 * Awards a Platinum Mastery achievement badge when a skill reaches 800+ XP.
 */
export async function awardSkillBadges(userId: string, skillName: string, newScore: number) {
  const earned = [];
  if (newScore >= PLATINUM_SKILL_XP) {
    const badgeName = `${skillName} Platinum Master`;
    let badge = await prisma.badge.findUnique({ where: { name: badgeName } });
    if (!badge) {
      badge = await prisma.badge.create({
        data: {
          name: badgeName,
          tier: BadgeTier.PLATINUM,
          description: `Reached Platinum mastery (${PLATINUM_SKILL_XP}+ XP) in ${skillName}`,
          icon: 'platinum-lion',
        },
      });
    }

    const existingUserBadge = await prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });

    if (!existingUserBadge) {
      await prisma.userBadge.create({
        data: { userId, badgeId: badge.id },
      });
      earned.push(badge);
    }
  }
  return earned;
}

/**
 * Awards `xpPerSkill` to each UserSkill on `userId`'s profile that matches `projectSkillIds`,
 * updates total User.xp + User.level, and checks Platinum badge threshold.
 */
export async function awardProjectMatchingSkillXp(
  userId: string,
  projectSkillIds: string[],
  xpPerSkill: number
): Promise<number> {
  if (!userId || projectSkillIds.length === 0 || xpPerSkill <= 0) return 0;

  const projectSkills = await prisma.skill.findMany({
    where: { id: { in: projectSkillIds } },
    select: { id: true, name: true },
  });

  for (const skill of projectSkills) {
    const existing = await prisma.userSkill.findUnique({
      where: { userId_skillId: { userId, skillId: skill.id } },
    });

    const newSkillScore = (existing?.score ?? 0) + xpPerSkill;

    if (existing) {
      await prisma.userSkill.update({
        where: { id: existing.id },
        data: { score: newSkillScore },
      });
    } else {
      // Auto-add skill from real project contribution; entry test is skipped/blocked thereafter
      await prisma.userSkill.create({
        data: {
          userId,
          skillId: skill.id,
          level: SkillLevel.BEGINNER,
          score: newSkillScore,
        },
      });
    }

    await awardSkillBadges(userId, skill.name, newSkillScore);
  }

  const totalDelta = projectSkills.length * xpPerSkill;
  if (totalDelta > 0) {
    await awardUserXpAndSyncLevel(userId, totalDelta);
  }

  return totalDelta;
}

/**
 * Computes live progress for system-wide achievement tasks and earned Platinum skill badges.
 */
export async function computeAchievementProgress(userId: string) {
  const [
    verifiedSkillsCount,
    platinumSkills,
    joinedTeamsCount,
    completedTasksCount,
    ownedProjectsCount,
    portfolioCount,
    dbBadges,
  ] = await Promise.all([
    prisma.userSkill.count({ where: { userId } }),
    prisma.userSkill.findMany({
      where: { userId, score: { gte: PLATINUM_SKILL_XP } },
      include: { skill: { select: { name: true } } },
    }),
    prisma.teamMember.count({ where: { userId } }),
    prisma.task.count({ where: { assigneeId: userId, status: TaskStatus.DONE } }),
    prisma.project.count({ where: { ownerId: userId } }),
    prisma.portfolioItem.count({ where: { userId } }),
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { awardedAt: 'desc' },
    }),
  ]);

  const tasks: AchievementTaskItem[] = [
    {
      id: 'first-verified-skill',
      title: 'First Spark',
      description: 'Verify your first skill by passing an entry assessment.',
      category: 'Skills',
      emblem: 'compass-spark',
      current: Math.min(verifiedSkillsCount, 1),
      target: 1,
      unlocked: verifiedSkillsCount >= 1,
      rewardHint: 'Verify 1 skill',
    },
    {
      id: 'polyglot-innovator',
      title: 'Polyglot Innovator',
      description: 'Build a versatile toolkit by verifying 3 different skills.',
      category: 'Skills',
      emblem: 'triple-prism',
      current: Math.min(verifiedSkillsCount, 3),
      target: 3,
      unlocked: verifiedSkillsCount >= 3,
      rewardHint: 'Verify 3 skills',
    },
    {
      id: 'team-player',
      title: 'Squad Member',
      description: 'Join your first collaborative project team.',
      category: 'Teamwork',
      emblem: 'squad-shield',
      current: Math.min(joinedTeamsCount, 1),
      target: 1,
      unlocked: joinedTeamsCount >= 1,
      rewardHint: 'Join 1 project team',
    },
    {
      id: 'task-finisher',
      title: 'Task Finisher',
      description: 'Complete 5 assigned Kanban tasks across your project teams.',
      category: 'Delivery',
      emblem: 'anvil-check',
      current: Math.min(completedTasksCount, 5),
      target: 5,
      unlocked: completedTasksCount >= 5,
      rewardHint: 'Finish 5 Kanban tasks',
    },
    {
      id: 'project-pioneer',
      title: 'Project Pioneer',
      description: 'Create and lead your own innovation project.',
      category: 'Teamwork',
      emblem: 'rocket-banner',
      current: Math.min(ownedProjectsCount, 1),
      target: 1,
      unlocked: ownedProjectsCount >= 1,
      rewardHint: 'Create 1 project',
    },
    {
      id: 'showcase-builder',
      title: 'Showcase Builder',
      description: 'Publish 2 real projects or demos in your Portfolio.',
      category: 'Portfolio',
      emblem: 'portfolio-gem',
      current: Math.min(portfolioCount, 2),
      target: 2,
      unlocked: portfolioCount >= 2,
      rewardHint: 'Add 2 portfolio items',
    },
  ];

  // Combine earned Platinum skill badges (only Platinum skill achievements) + unlocked system milestones
  const platinumBadges = dbBadges
    .filter(
      (ub) =>
        ub.badge.tier === BadgeTier.PLATINUM ||
        ub.badge.name.toLowerCase().includes('platinum')
    )
    .map((ub) => ({
      id: ub.badge.id,
      name: ub.badge.name,
      description: ub.badge.description,
      tier: ub.badge.tier,
      icon: 'platinum-lion',
      category: 'Skill Mastery',
      awardedAt: ub.awardedAt,
    }));

  // Ensure any Platinum skill without a DB badge row is still represented
  const existingNames = new Set(platinumBadges.map((b) => b.name.toLowerCase()));
  for (const ps of platinumSkills) {
    const expectedName = `${ps.skill.name} Platinum Master`;
    if (!existingNames.has(expectedName.toLowerCase())) {
      platinumBadges.push({
        id: `platinum-${ps.skillId}`,
        name: expectedName,
        description: `Reached Platinum mastery (${PLATINUM_SKILL_XP}+ XP) in ${ps.skill.name}`,
        tier: BadgeTier.PLATINUM,
        icon: 'platinum-lion',
        category: 'Skill Mastery',
        awardedAt: new Date(),
      });
    }
  }

  const systemEarned = tasks
    .filter((t) => t.unlocked)
    .map((t) => ({
      id: t.id,
      name: t.title,
      description: t.description,
      tier: t.category,
      icon: t.emblem,
      category: t.category,
      awardedAt: new Date(),
    }));

  return {
    badges: [...platinumBadges, ...systemEarned],
    tasks,
  };
}
