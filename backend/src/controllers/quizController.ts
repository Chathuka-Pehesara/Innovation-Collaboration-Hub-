import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { PrismaClient, SkillLevel, BadgeTier } from '@prisma/client';
import { buildRandomizedQuiz, QuestionItem } from '../data/skillQuestionBank';

const prisma = new PrismaClient();

interface ActiveQuizSession {
  userId?: string;
  skillName: string;
  questions: QuestionItem[];
  expiresAt: number;
}

const activeQuizSessions = new Map<string, ActiveQuizSession>();

const cleanupExpiredQuizzes = () => {
  const now = Date.now();
  for (const [id, session] of activeQuizSessions.entries()) {
    if (session.expiresAt <= now) {
      activeQuizSessions.delete(id);
    }
  }
};

export const generateQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { skillName } = req.body;
    if (!skillName) {
      res.status(400).json({ error: 'skillName is required' });
      return;
    }

    cleanupExpiredQuizzes();

    const user = (req as any).user;
    const userId = user?.id || user?.userId;
    const questions = buildRandomizedQuiz(skillName, 5);
    const quizId = crypto.randomUUID();

    activeQuizSessions.set(quizId, {
      userId,
      skillName: skillName.trim(),
      questions,
      expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
    });

    // Never send answer indices to the frontend
    res.json({
      quizId,
      questions: questions.map((q) => ({ question: q.question, options: q.options })),
    });
  } catch (error) {
    next(error);
  }
};

export const evaluateQuiz = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const userId = user.id || user.userId;

    const { skillName, answers, quizId } = req.body;
    if (!skillName || !Array.isArray(answers)) {
      res.status(400).json({ error: 'skillName and answers array are required' });
      return;
    }

    const session = quizId ? activeQuizSessions.get(quizId) : undefined;
    if (quizId) {
      activeQuizSessions.delete(quizId);
    }

    // Find or create skill
    let skill = await prisma.skill.findUnique({
      where: { name: skillName.trim() }
    });
    
    if (!skill) {
      skill = await prisma.skill.create({
        data: { name: skillName.trim() }
      });
    }
    
    const skillId = skill.id;
    const questions = session?.questions || buildRandomizedQuiz(skillName, 5);
    
    let correctCount = 0;
    answers.forEach((ans: number, index: number) => {
      if (questions[index] && questions[index].answer === ans) {
        correctCount++;
      }
    });

    const score = correctCount; // 0 to 5
    const passed = score >= 3;

    // Save assessment
    const assessment = await prisma.skillAssessment.create({
      data: {
        userId,
        skillId,
        score,
        passed
      }
    });

    // Update UserSkill score
    let newScore = score * 10;
    const userSkill = await prisma.userSkill.findUnique({
      where: { userId_skillId: { userId, skillId } }
    });

    if (userSkill) {
      newScore = userSkill.score;
      if (passed) {
        newScore += (score * 10);
      } else {
        newScore = Math.max(0, newScore - 10);
      }

      await prisma.userSkill.update({
        where: { id: userSkill.id },
        data: { score: newScore }
      });
    } else {
      if (passed) {
        await prisma.userSkill.create({
          data: {
            userId,
            skillId,
            level: SkillLevel.BEGINNER,
            score: newScore
          }
        });
      }
    }

    // Award Badges based on newScore
    const badgeEarned = [];
    if (passed) {
      const tiers: { tier: BadgeTier; threshold: number; icon: string }[] = [
        { tier: BadgeTier.PLATINUM, threshold: 100, icon: 'Award' },
        { tier: BadgeTier.GOLD, threshold: 75, icon: 'Star' },
        { tier: BadgeTier.SILVER, threshold: 50, icon: 'Shield' },
        { tier: BadgeTier.BRONZE, threshold: 25, icon: 'Medal' }
      ];

      for (const t of tiers) {
        if (newScore >= t.threshold) {
          const badgeName = `${skill.name} ${t.tier}`;
          let badge = await prisma.badge.findUnique({ where: { name: badgeName } });
          if (!badge) {
            badge = await prisma.badge.create({
              data: {
                name: badgeName,
                tier: t.tier,
                description: `Achieved ${t.tier} level in ${skill.name}`,
                icon: t.icon
              }
            });
          }

          const existingUserBadge = await prisma.userBadge.findUnique({
            where: { userId_badgeId: { userId, badgeId: badge.id } }
          });

          if (!existingUserBadge) {
            await prisma.userBadge.create({
              data: { userId, badgeId: badge.id }
            });
            badgeEarned.push(badge);
          }
        }
      }
    }

    if (passed) {
      await prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: score * 10 } }
      }).catch(() => {});
    }

    res.json({ passed, score, correctCount, total: questions.length, skill, badgesEarned: badgeEarned });
  } catch (error) {
    next(error);
  }
};
