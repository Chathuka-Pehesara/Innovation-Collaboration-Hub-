import { Response, NextFunction } from 'express';
import { TaskStatus, TeamRole, TeamInviteStatus, TeamInviteType } from '@prisma/client';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import * as notificationService from '../services/notificationService';
import { awardProjectMatchingSkillXp } from '../utils/skillBadges';

async function isTeamMember(teamId: string, userId: string): Promise<boolean> {
  const member = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId, userId } },
  });
  return Boolean(member);
}

async function isTeamLead(teamId: string, userId: string): Promise<boolean> {
  const member = await prisma.teamMember.findUnique({
    where: { teamId_userId: { teamId, userId } },
  });
  return member?.role === TeamRole.LEAD;
}

// Helper to log team activity
async function logActivity(teamId: string, action: string, userId: string) {
  await prisma.activity.create({
    data: { teamId, action, userId }
  });
}

// Create a new team linked to a project
export const createTeam = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.body;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }

    // Check if team already exists
    const existingTeam = await prisma.team.findUnique({ where: { projectId } });
    if (existingTeam) {
      res.status(200).json(existingTeam);
      return;
    }

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const leadUserId = project.ownerId;

    const team = await prisma.team.create({
      data: { projectId }
    });

    // Always make the project owner the LEAD
    await prisma.teamMember.create({
      data: { teamId: team.id, userId: leadUserId, role: TeamRole.LEAD }
    });

    await logActivity(team.id, 'Team Created', leadUserId);

    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

// Get team details, members, invites, and activity
export const getTeamDetails = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
      include: {
        members: true,
        invites: true,
        tasks: true,
        resources: true,
        activities: { orderBy: { createdAt: 'desc' }, take: 20 },
        project: true
      }
    });
    if (!team) {
        res.status(404).json({ error: 'Team not found' });
        return;
    }
    res.json(team);
  } catch (error) {
    next(error);
  }
};

// Send an invite to a user
export const sendInvite = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.body;
    const actorId = req.user?.userId;
    if (!actorId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }

    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
      include: { project: true }
    });
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }

    const isOwner = team.project.ownerId === actorId;
    if (!isOwner && !(await isTeamLead(req.params.id, actorId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only project owner or team lead can send invites' });
      return;
    }

    const existingMember = await prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId: req.params.id, userId } }
    });
    if (existingMember) {
      res.status(400).json({ error: 'User is already a member of this team' });
      return;
    }

    const existingInvite = await prisma.teamInvite.findUnique({
      where: { teamId_userId: { teamId: req.params.id, userId } }
    });

    if (existingInvite) {
      if (existingInvite.status === TeamInviteStatus.PENDING) {
        res.status(400).json({ error: 'An invitation is already pending for this user on this project' });
        return;
      }
      if (existingInvite.status === TeamInviteStatus.ACCEPTED) {
        res.status(400).json({ error: 'User has already joined this project' });
        return;
      }
      // If previously DECLINED, allow re-inviting by resetting status to PENDING
      const reInvited = await prisma.teamInvite.update({
        where: { id: existingInvite.id },
        data: { status: TeamInviteStatus.PENDING, type: TeamInviteType.INVITE }
      });
      await logActivity(req.params.id, `Re-invited ${userId} to join the team`, actorId);
      notificationService
        .createNotification(
          userId,
          'TEAM_INVITE',
          `Project Invitation: ${team.project.title}`,
          `You have been invited to join ${team.project.title}.`,
          team.project.id
        )
        .catch(() => {});
      res.status(200).json(reInvited);
      return;
    }

    const invite = await prisma.teamInvite.create({
      data: {
        teamId: req.params.id,
        userId,
        type: TeamInviteType.INVITE,
        status: TeamInviteStatus.PENDING
      }
    });

    await logActivity(req.params.id, `Invited ${userId} to join the team`, actorId);
    notificationService
      .createNotification(
        userId,
        'TEAM_INVITE',
        `Project Invitation: ${team.project.title}`,
        `You have been invited to join ${team.project.title}.`,
        team.project.id
      )
      .catch(() => {});
    res.status(201).json(invite);
  } catch (error: any) {
    if (error.code === 'P2002') {
        res.status(400).json({ error: 'Invite already exists' });
        return;
    }
    next(error);
  }
};

export const applyToTeam = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actorId = req.user?.userId;
    if (!actorId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }

    const team = await prisma.team.findUnique({
      where: { id: req.params.id },
      include: { project: true }
    });
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }
    if (team.project.ownerId === actorId) {
      res.status(400).json({ error: 'Project owner is already the team lead' });
      return;
    }

    // Ensure the project owner is recorded as LEAD
    await prisma.teamMember.upsert({
      where: { teamId_userId: { teamId: team.id, userId: team.project.ownerId } },
      update: {},
      create: { teamId: team.id, userId: team.project.ownerId, role: TeamRole.LEAD }
    });
    
    const existing = await prisma.teamInvite.findUnique({
      where: {
        teamId_userId: { teamId: req.params.id, userId: actorId }
      }
    });

    if (existing) {
      if (existing.status === TeamInviteStatus.PENDING) {
        res.status(400).json({ error: 'Application already exists' });
        return;
      } else if (existing.status === TeamInviteStatus.ACCEPTED) {
        res.status(400).json({ error: 'You are already a member' });
        return;
      } else if (existing.status === TeamInviteStatus.DECLINED) {
        const updated = await prisma.teamInvite.update({
          where: { id: existing.id },
          data: { status: TeamInviteStatus.PENDING, type: TeamInviteType.APPLICATION }
        });
        await logActivity(req.params.id, `${actorId} requested to join the team again`, actorId);
        notificationService
          .createNotification(
            team.project.ownerId,
            'TEAM_INVITE',
            `New Join Request for ${team.project.title}`,
            `A user requested to join your project team.`,
            team.project.id
          )
          .catch(() => {});
        res.status(200).json(updated);
        return;
      }
    }

    const application = await prisma.teamInvite.create({
      data: {
        teamId: req.params.id,
        userId: actorId,
        type: TeamInviteType.APPLICATION,
        status: TeamInviteStatus.PENDING
      }
    });

    await logActivity(req.params.id, `${actorId} requested to join the team`, actorId);
    notificationService
      .createNotification(
        team.project.ownerId,
        'TEAM_INVITE',
        `New Join Request for ${team.project.title}`,
        `A user requested to join your project team.`,
        team.project.id
      )
      .catch(() => {});
    res.status(201).json(application);
  } catch (error: any) {
    if (error.code === 'P2002') {
        res.status(400).json({ error: 'Application already exists' });
        return;
    }
    next(error);
  }
};

// Get all invitations received by the current user
export const getMyInvites = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }

    const invites = await prisma.teamInvite.findMany({
      where: {
        userId,
        type: TeamInviteType.INVITE,
      },
      include: {
        team: {
          include: {
            project: {
              include: {
                category: { select: { id: true, name: true } },
                owner: { select: { id: true, name: true, avatarUrl: true } },
              },
            },
            members: {
              select: { userId: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(invites);
  } catch (error) {
    next(error);
  }
};

// Accept or decline an invite
export const respondToInvite = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body; // ACCEPTED or DECLINED
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    const inviteId = req.params.inviteId;
    const existingInvite = await prisma.teamInvite.findUnique({ where: { id: inviteId } });
    if (!existingInvite) {
      res.status(404).json({ error: 'Invite not found' });
      return;
    }

    const canRespond =
      existingInvite.type === TeamInviteType.INVITE
        ? existingInvite.userId === userId
        : await isTeamLead(existingInvite.teamId, userId);

    if (!canRespond && req.user?.role?.toLowerCase() !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Not authorized to respond to this invite' });
      return;
    }

    const normalizedStatus = status ? (typeof status === 'string' ? (status.toUpperCase() as TeamInviteStatus) : status) : undefined;

    const invite = await prisma.teamInvite.update({
      where: { id: inviteId },
      data: { status: normalizedStatus }
    });

    if (normalizedStatus === TeamInviteStatus.ACCEPTED) {
      const existingMember = await prisma.teamMember.findUnique({
        where: { teamId_userId: { teamId: invite.teamId, userId: invite.userId } },
      });

      if (!existingMember) {
        await prisma.teamMember.create({
          data: { teamId: invite.teamId, userId: invite.userId, role: TeamRole.MEMBER },
        });
      }

      // Award +5 XP per matching project skill (only once per project join)
      const alreadyRewarded = await prisma.activity.findFirst({
        where: {
          teamId: invite.teamId,
          userId: invite.userId,
          action: { contains: 'joined the team' },
        },
      });

      if (!alreadyRewarded) {
        const teamWithSkills = await prisma.team.findUnique({
          where: { id: invite.teamId },
          include: {
            project: {
              include: { skills: { include: { skill: true } } },
            },
          },
        });

        const projectSkillIds = teamWithSkills?.project?.skills?.map((ps) => ps.skillId) || [];
        await awardProjectMatchingSkillXp(invite.userId, projectSkillIds, 5);
      }

      await logActivity(invite.teamId, `User ${invite.userId} joined the team`, invite.userId);
    } else {
      await logActivity(invite.teamId, `User ${invite.userId} declined the invite`, invite.userId);
    }

    res.json(invite);
  } catch (error) {
    next(error);
  }
};

// Manage Kanban Tasks
export const createTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, description, assigneeId } = req.body;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    if (!(await isTeamMember(req.params.id, userId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only team members can create tasks' });
      return;
    }

    const task = await prisma.task.create({
      data: { teamId: req.params.id, title, description, assigneeId }
    });

    await logActivity(req.params.id, `Created task: ${title}`, userId);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, assigneeId, title, description } = req.body;
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    const existingTask = await prisma.task.findUnique({ where: { id: req.params.taskId } });
    if (!existingTask) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    if (!(await isTeamMember(existingTask.teamId, userId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only team members can update tasks' });
      return;
    }

    const normalizedStatus = status ? (typeof status === 'string' ? (status.toUpperCase() as TaskStatus) : status) : undefined;
    const task = await prisma.task.update({
      where: { id: req.params.taskId },
      data: { status: normalizedStatus, assigneeId, title, description }
    });

    // Award +5 XP per matching project skill to the assignee (or completer) when marked DONE for the first time
    const rewardUserId = task.assigneeId || userId;
    if (
      normalizedStatus === TaskStatus.DONE &&
      existingTask.status !== TaskStatus.DONE &&
      rewardUserId
    ) {
      const rewardTag = `Task completion XP:${task.id}`;
      const alreadyRewarded = await prisma.activity.findFirst({
        where: { teamId: task.teamId, action: rewardTag },
      });

      if (!alreadyRewarded) {
        const teamWithSkills = await prisma.team.findUnique({
          where: { id: task.teamId },
          include: { project: { include: { skills: true } } },
        });
        const projectSkillIds = teamWithSkills?.project?.skills?.map((ps) => ps.skillId) || [];
        await awardProjectMatchingSkillXp(rewardUserId, projectSkillIds, 5);
        await logActivity(task.teamId, rewardTag, rewardUserId);
      }
    }

    await logActivity(task.teamId, `Updated task: ${task.title}`, userId);
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    const existingTask = await prisma.task.findUnique({ where: { id: req.params.taskId } });
    if (!existingTask) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    if (!(await isTeamMember(existingTask.teamId, userId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only team members can delete tasks' });
      return;
    }
    const task = await prisma.task.delete({
      where: { id: req.params.taskId }
    });
    
    await logActivity(task.teamId, `Deleted task: ${task.title}`, userId);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

// Upload resource (Local storage placeholder)
export const uploadResource = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!(req as any).file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
    }
    
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    if (!(await isTeamMember(req.params.id, userId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only team members can upload resources' });
      return;
    }
    // req.file path is provided by multer middleware
    const fileUrl = `/uploads/${(req as any).file.filename}`;

    const resource = await prisma.resource.create({
      data: {
        teamId: req.params.id,
        fileName: (req as any).file.originalname,
        fileUrl,
        uploadedBy: userId
      }
    });

    await logActivity(req.params.id, `Uploaded resource: ${(req as any).file.originalname}`, userId);
    res.status(201).json(resource);
  } catch (error) {
    next(error);
  }
};

// Get Team by Project ID (convenience helper)
export const getTeamByProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const team = await prisma.team.findUnique({
      where: { projectId: req.params.projectId },
      include: {
        members: true,
        invites: true,
        tasks: true,
        resources: true,
        activities: { orderBy: { createdAt: 'desc' }, take: 50 },
        project: true
      }
    });
    // Don't error out, just return null if no team yet
    res.json(team);
  } catch (error) {
    next(error);
  }
};

// Manage Team Members (Lead only)
export const updateMemberRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { role } = req.body;
    const actorId = req.user?.userId;
    if (!actorId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    if (!(await isTeamLead(req.params.id, actorId)) && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Only team lead can update member roles' });
      return;
    }

    const normalizedRole = role ? (typeof role === 'string' ? (role.toUpperCase() as TeamRole) : role) : undefined;
    const member = await prisma.teamMember.update({
      where: { 
        teamId_userId: { teamId: req.params.id, userId: req.params.userId } 
      },
      data: { role: normalizedRole }
    });

    await logActivity(req.params.id, `Updated ${req.params.userId}'s role to ${role}`, actorId);
    res.json(member);
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const actorId = req.user?.userId;
    if (!actorId) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    if (
      actorId !== req.params.userId &&
      !(await isTeamLead(req.params.id, actorId)) &&
      req.user?.role !== 'admin'
    ) {
      res.status(403).json({ error: 'Forbidden: Only team lead or the member can remove membership' });
      return;
    }

    await prisma.teamMember.delete({
      where: { 
        teamId_userId: { teamId: req.params.id, userId: req.params.userId } 
      }
    });

    // Also delete any existing team invite/application so they can apply again later
    await prisma.teamInvite.deleteMany({
      where: { teamId: req.params.id, userId: req.params.userId }
    });

    await logActivity(req.params.id, `Removed ${req.params.userId} from the team`, actorId);
    res.json({ message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};
