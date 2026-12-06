import { BadgeTier } from '@prisma/client';
import prisma from '../lib/prisma';

const BADGE_TIERS: Array<{ tier: BadgeTier; threshold: number; icon: string }> = [
  { tier: BadgeTier.PLATINUM, threshold: 800, icon: 'Award' },
  { tier: BadgeTier.GOLD, threshold: 500, icon: 'Star' },
  { tier: BadgeTier.SILVER, threshold: 300, icon: 'Shield' },
  { tier: BadgeTier.BRONZE, threshold: 100, icon: 'Medal' },
];

export const XP_PER_USER_LEVEL = 100;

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

export async function awardSkillBadges(userId: string, skillName: string, newScore: number) {
  const earned = [];
  for (const t of BADGE_TIERS) {
    if (newScore >= t.threshold) {
      const badgeName = `${skillName} ${t.tier}`;
      let badge = await prisma.badge.findUnique({ where: { name: badgeName } });
      if (!badge) {
        badge = await prisma.badge.create({
          data: {
            name: badgeName,
            tier: t.tier,
            description: `Achieved ${t.tier} level in ${skillName}`,
            icon: t.icon,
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
  }
  return earned;
}

/**
 * Awards `xpPerSkill` to each UserSkill on `userId`'s profile that matches `projectSkillIds`,
 * updates total User.xp + User.level, and checks badge thresholds.
 */
export async function awardProjectMatchingSkillXp(
  userId: string,
  projectSkillIds: string[],
  xpPerSkill: number
): Promise<number> {
  if (!userId || projectSkillIds.length === 0 || xpPerSkill <= 0) return 0;

  const matchingUserSkills = await prisma.userSkill.findMany({
    where: { userId, skillId: { in: projectSkillIds } },
    include: { skill: true },
  });

  for (const us of matchingUserSkills) {
    const newSkillScore = us.score + xpPerSkill;
    await prisma.userSkill.update({
      where: { id: us.id },
      data: { score: newSkillScore },
    });
    await awardSkillBadges(userId, us.skill.name, newSkillScore);
  }

  const totalDelta = matchingUserSkills.length * xpPerSkill;
  if (totalDelta > 0) {
    await awardUserXpAndSyncLevel(userId, totalDelta);
  }

  return totalDelta;
}
