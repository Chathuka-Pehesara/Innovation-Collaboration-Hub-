import { Request, Response, NextFunction } from 'express';
import { ProjectStatus } from '@prisma/client';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { awardProjectMatchingSkillXp } from '../utils/skillBadges';

const RESOLVED_JWT_SECRET = process.env.JWT_SECRET || 'dev-only-jwt-secret-change-me';

const getOptionalUserId = (req: Request): string | undefined => {
  const existingUserId = (req as AuthRequest).user?.userId;
  if (existingUserId) return existingUserId;

  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return undefined;

  try {
    const payload = jwt.verify(authHeader.split(' ')[1], RESOLVED_JWT_SECRET) as { userId?: string };
    return payload.userId;
  } catch {
    return undefined;
  }
};

const normalizeProjectStatus = (status?: string): ProjectStatus | undefined => {
  if (!status) return undefined;
  const upper = status.trim().toUpperCase().replace(/\s+/g, '_');
  if (upper === 'OPEN' || upper === 'IN_PROGRESS' || upper === 'ACTIVE') {
    return ProjectStatus.IN_PROGRESS;
  }
  if (upper === 'DRAFT') return ProjectStatus.DRAFT;
  if (upper === 'COMPLETED') return ProjectStatus.COMPLETED;
  if (upper === 'ARCHIVED') return ProjectStatus.ARCHIVED;
  return undefined;
};

const canModifyProject = (req: AuthRequest, ownerId: string): boolean => {
  return Boolean(req.user && (req.user.userId === ownerId || req.user.role?.toLowerCase() === 'admin'));
};

export const createProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const userId = user?.id || user?.userId;
    if (!user || !userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }

    const { title, description, categoryId, teamSize, imageUrl, githubUrl, status } = req.body;
    const parsedTeamSize = parseInt(teamSize);
    const normalizedStatus = normalizeProjectStatus(status) || ProjectStatus.DRAFT;
    const project = await prisma.project.create({
      data: {
        title,
        description,
        status: normalizedStatus,
        imageUrl: imageUrl || null,
        githubUrl: githubUrl ? String(githubUrl).trim() : null,
        categoryId: categoryId || null,
        ownerId: userId,
        teamSize: !isNaN(parsedTeamSize) ? parsedTeamSize : 1,
        team: {
          create: {
            members: {
              create: {
                userId,
                role: 'LEAD'
              }
            }
          }
        }
      } as any
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, tag, status, search, page = '1', limit = '10' } = req.query;
    const currentUserId = getOptionalUserId(req);

    const conditions: any[] = [];
    if (category) conditions.push({ categoryId: category });
    if (search) {
      conditions.push({
        OR: [
          { title: { contains: search as string } },
          { description: { contains: search as string } }
        ]
      });
    }
    if (tag) {
      conditions.push({
        tags: {
          some: {
            tag: { name: tag as string }
          }
        }
      });
    }

    const requestedStatus = normalizeProjectStatus(status as string | undefined);
    if (requestedStatus) {
      if (requestedStatus === ProjectStatus.IN_PROGRESS) {
        conditions.push({ status: ProjectStatus.IN_PROGRESS });
      } else if (currentUserId) {
        // Draft, completed, and archived projects are visible only to their owner
        conditions.push({ status: requestedStatus, ownerId: currentUserId });
      } else {
        conditions.push({ status: ProjectStatus.IN_PROGRESS, id: '__none__' });
      }
    } else {
      // Default feed: other users only see open/active (IN_PROGRESS) projects; owners also see their own projects
      conditions.push({
        OR: [
          { status: ProjectStatus.IN_PROGRESS },
          ...(currentUserId ? [{ ownerId: currentUserId }] : [])
        ]
      });
    }

    const whereClause: any = conditions.length > 0 ? { AND: conditions } : {};

    const parsedPage = parseInt(page as string);
    const parsedLimit = parseInt(limit as string);
    const pageNum = isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const limitNum = isNaN(parsedLimit) || parsedLimit < 1 ? 10 : parsedLimit;
    const skip = (pageNum - 1) * limitNum;

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where: whereClause,
        include: {
          category: true,
          tags: { include: { tag: true } },
          skills: { include: { skill: true } },
          owner: { select: { id: true, name: true, avatarUrl: true } },
          team: {
            include: {
              members: {
                include: {
                  user: { select: { id: true, name: true, avatarUrl: true } }
                }
              },
              invites: {
                select: { id: true, userId: true, status: true, type: true }
              }
            }
          }
        },
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.project.count({ where: whereClause })
    ]);

    res.json({
      data: projects,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        tags: { include: { tag: true } },
        skills: { include: { skill: true } },
        aiResult: true,
        owner: { select: { id: true, name: true, avatarUrl: true } },
        team: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, avatarUrl: true } }
              }
            },
            invites: {
              include: {
                user: { select: { id: true, name: true, avatarUrl: true } }
              }
            }
          }
        }
      }
    });
    if (!project) {
        res.status(404).json({ error: 'Project not found' });
        return;
    }
    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const projectId = req.params.id;
    const existingProject = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existingProject) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, existingProject.ownerId)) {
      res.status(403).json({ error: 'Forbidden: Only project owner or admin can update this project' });
      return;
    }

    const { title, description, categoryId, teamSize, imageUrl, githubUrl, status } = req.body;
    const parsedTeamSize = teamSize ? parseInt(teamSize) : undefined;
    const normalizedStatus = normalizeProjectStatus(status);
    const project = await prisma.project.update({
      where: { id: projectId },
      data: { 
        title, 
        description,
        status: normalizedStatus,
        imageUrl: imageUrl === undefined ? undefined : (imageUrl || null),
        githubUrl: githubUrl === undefined ? undefined : (githubUrl ? String(githubUrl).trim() : null),
        categoryId: categoryId === undefined ? undefined : (categoryId || null),
        teamSize: parsedTeamSize !== undefined && !isNaN(parsedTeamSize) ? parsedTeamSize : undefined
      } as any
    });

    // Award +15 XP per matching project skill to team members when project is marked COMPLETED for the first time
    if (
      normalizedStatus === ProjectStatus.COMPLETED &&
      existingProject.status !== ProjectStatus.COMPLETED
    ) {
      const projectFull = await prisma.project.findUnique({
        where: { id: projectId },
        include: {
          skills: true,
          team: { include: { members: true } },
        },
      });
      const projectSkillIds = projectFull?.skills?.map((ps) => ps.skillId) || [];
      const teamId = projectFull?.team?.id;

      if (teamId && projectSkillIds.length > 0) {
        const rewardTag = `Project completion XP:${projectId}`;
        const alreadyRewarded = await prisma.activity.findFirst({
          where: { teamId, action: rewardTag },
        });
        if (!alreadyRewarded) {
          for (const member of projectFull!.team!.members) {
            await awardProjectMatchingSkillXp(member.userId, projectSkillIds, 15);
          }
          await prisma.activity.create({
            data: { teamId, action: rewardTag, userId: existingProject.ownerId },
          });
        }
      }
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const projectId = req.params.id;
    const existingProject = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existingProject) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, existingProject.ownerId)) {
      res.status(403).json({ error: 'Forbidden: Only project owner or admin can delete this project' });
      return;
    }

    await prisma.project.delete({
      where: { id: projectId }
    });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export const addTagsToProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { tags } = req.body; 
    if (!tags || !Array.isArray(tags)) {
      res.status(400).json({ error: 'Tags array required' });
      return;
    }

    const projectId = req.params.id;
    
    // Ensure the project exists before adding tags
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, project.ownerId)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    for (const tagName of tags) {
      let tag = await prisma.tag.findUnique({ where: { name: tagName } });
      if (!tag) {
        tag = await prisma.tag.create({ data: { name: tagName } });
      }
      
      await prisma.projectTag.upsert({
        where: {
          projectId_tagId: { projectId, tagId: tag.id }
        },
        create: { projectId, tagId: tag.id },
        update: {}
      });
    }

    res.json({ message: 'Tags added successfully' });
  } catch (error) {
    next(error);
  }
};

export const addSkillsToProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { skills } = req.body; 
    if (!skills || !Array.isArray(skills)) {
      res.status(400).json({ error: 'Skills array required' });
      return;
    }

    const projectId = req.params.id;
    
    // Ensure the project exists before adding skills
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, project.ownerId)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    for (const skillName of skills) {
      let skill = await prisma.skill.findUnique({ where: { name: skillName } });
      if (!skill) {
        skill = await prisma.skill.create({ data: { name: skillName } });
      }
      
      await prisma.projectSkill.upsert({
        where: {
          projectId_skillId: { projectId, skillId: skill.id }
        },
        create: { projectId, skillId: skill.id },
        update: {}
      });
    }

    res.json({ message: 'Skills added successfully' });
  } catch (error) {
    next(error);
  }
};

export const updateProjectStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const projectId = req.params.id;
    const existingProject = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existingProject) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, existingProject.ownerId)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const { status } = req.body;
    const normalizedStatus = status ? (typeof status === 'string' ? (status.toUpperCase() as ProjectStatus) : status) : undefined;
    const project = await prisma.project.update({
      where: { id: projectId },
      data: { status: normalizedStatus }
    });
    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const receiveAIResult = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { score, suggestions } = req.body;
    const projectId = req.params.id;
    const existingProject = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existingProject) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    if (!canModifyProject(req, existingProject.ownerId)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const result = await prisma.aIResult.upsert({
      where: { projectId },
      update: { score, suggestions: JSON.stringify(suggestions) },
      create: { projectId, score, suggestions: JSON.stringify(suggestions) }
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};
