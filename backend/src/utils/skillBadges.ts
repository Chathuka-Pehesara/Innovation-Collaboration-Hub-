import { BadgeTier } from '@prisma/client';
import prisma from '../lib/prisma';

const BADGE_TIERS: Array<{ tier: BadgeTier; threshold: number; icon: string }> = [
  { tier: BadgeTier.PLATINUM, threshold: 800, icon: 'Award' },
  { tier: BadgeTier.GOLD, threshold: 500, icon: 'Star' },
  { tier: BadgeTier.SILVER, threshold: 300, icon: 'Shield' },
  { tier: BadgeTier.BRONZE, threshold: 100, icon: 'Medal' },
];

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
 * updates total User.xp, and checks badge thresholds.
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

  if (matchingUserSkills.length > 0) {
    await prisma.user
      .update({
        where: { id: userId },
        data: { xp: { increment: matchingUserSkills.length * xpPerSkill } },
      })
      .catch(() => {});
  }

  return matchingUserSkills.length * xpPerSkill;
}
