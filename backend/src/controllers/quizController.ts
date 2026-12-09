import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { SkillLevel } from '@prisma/client';
import prisma from '../lib/prisma';
import { buildRandomizedQuiz, QuestionItem } from '../data/skillQuestionBank';
import { awardSkillBadges, awardUserXpAndSyncLevel } from '../utils/skillBadges';

const ENTRY_SKILL_XP = 10;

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

    const user = (req as any).user;
    const userId = user?.id || user?.userId;

    // One-time entry verification check: block retaking if skill is already verified
    if (userId) {
      const existingSkill = await prisma.skill.findUnique({
        where: { name: skillName.trim() },
      });
      if (existingSkill) {
        const alreadyHasSkill = await prisma.userSkill.findUnique({
          where: { userId_skillId: { userId, skillId: existingSkill.id } },
        });
        if (alreadyHasSkill) {
          res.status(400).json({
            error: 'This skill is already verified on your profile. Improve its XP by joining projects that use it!',
          });
          return;
        }
      }
    }

    cleanupExpiredQuizzes();

    const questions = buildRandomizedQuiz(skillName, 5);
    const quizId = crypto.randomUUID();

    activeQuizSessions.set(quizId, {
      userId,
      skillName: skillName.trim(),
      questions,
      expiresAt: Date.now() + 30 * 60 * 1000,
    });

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

    let skill = await prisma.skill.findUnique({
      where: { name: skillName.trim() },
    });

    if (!skill) {
      skill = await prisma.skill.create({
        data: { name: skillName.trim() },
      });
    }

    const skillId = skill.id;

    // Prevent retaking entry test on already-verified skills
    const existingUserSkill = await prisma.userSkill.findUnique({
      where: { userId_skillId: { userId, skillId } },
    });
    if (existingUserSkill) {
      res.status(400).json({
        error: 'Skill is already verified. Earn additional XP by joining projects that require this skill.',
      });
      return;
    }

    const questions = session?.questions || buildRandomizedQuiz(skillName, 5);

    let correctCount = 0;
    answers.forEach((ans: number, index: number) => {
      if (questions[index] && questions[index].answer === ans) {
        correctCount++;
      }
    });

    const score = correctCount; // 0 to 5
    const passed = score >= 3;

    // Anti-farming check: only award +10 XP if user has never passed this skill's entry assessment before
    const previouslyPassed = await prisma.skillAssessment.findFirst({
      where: { userId, skillId, passed: true },
    });

    await prisma.skillAssessment.create({
      data: {
        userId,
        skillId,
        score,
        passed,
      },
    });

    const xpEarned = passed && !previouslyPassed ? ENTRY_SKILL_XP : 0;

    if (passed) {
      await prisma.userSkill.create({
        data: {
          userId,
          skillId,
          level: SkillLevel.BEGINNER,
          score: ENTRY_SKILL_XP,
        },
      });

      // Award +10 User XP if first time passing OR if user record didn't receive entry XP yet
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { xp: true },
      });
      const shouldAwardUserXp = xpEarned > 0 || (currentUser && currentUser.xp < ENTRY_SKILL_XP);

      if (shouldAwardUserXp) {
        await awardUserXpAndSyncLevel(userId, ENTRY_SKILL_XP);
      }
    }

    const badgesEarned = passed ? await awardSkillBadges(userId, skill.name, ENTRY_SKILL_XP) : [];

    res.json({
      passed,
      score,
      correctCount,
      total: questions.length,
      xpEarned: passed ? ENTRY_SKILL_XP : 0,
      skill,
      badgesEarned,
    });
  } catch (error) {
    next(error);
  }
};
