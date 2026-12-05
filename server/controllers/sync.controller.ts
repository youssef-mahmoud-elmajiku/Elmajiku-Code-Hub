import { Request, Response } from 'express';
import prisma from '../config/db';

export interface TombstoneRecord {
  entityType: string;
  entityId: string;
  deletedAt: string;
}

export const getSyncData = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;

    // Strict multi-tenancy & soft-delete filter: only non-deleted data for active user
    const whereClause = { userId };
    const whereActive = { userId, deletedAt: null };

    const [
      subjects, lectures, tasks, obstacles, exams, studentNotes,
      projects, timeLogs, clients, invoices, contentPosts, notifications,
      lifeGoals, lifeHabits, healthMetrics, financeTransactions,
      familyMembers, familyEvents, knowledgeNotes, userProfileData, lifeEvents
    ] = await Promise.all([
      prisma.subject.findMany({ where: whereClause }),
      prisma.lecture.findMany({ where: whereClause }),
      prisma.task.findMany({ where: whereClause }),
      prisma.obstacle.findMany({ where: whereClause }),
      prisma.exam.findMany({ where: whereClause }),
      prisma.studentNote.findMany({ where: whereClause }),
      prisma.project.findMany({ where: whereClause }),
      prisma.timeLog.findMany({ where: whereClause }),
      prisma.client.findMany({ where: whereClause }),
      prisma.invoice.findMany({ where: whereClause }),
      prisma.contentPost.findMany({ where: whereClause }),
      prisma.appNotification.findMany({ where: whereClause }),

      // 🌟 LifeOS Core Entities (Track 10A)
      prisma.lifeGoal.findMany({ where: whereActive }),
      prisma.lifeHabit.findMany({ where: whereActive }),
      prisma.healthMetric.findMany({ where: whereActive }),
      prisma.financeTransaction.findMany({ where: whereActive }),
      prisma.familyMember.findMany({ where: whereActive }),
      prisma.familyEvent.findMany({ where: whereActive }),
      prisma.knowledgeNote.findMany({ where: whereActive }),
      prisma.userProfileData.findUnique({ where: { userId } }),
      prisma.lifeEventRecord.findMany({ where: whereActive, orderBy: { timestamp: 'desc' }, take: 100 })
    ]);

    // Parse JSON-stored fields for client consistency
    const parsedGoals = lifeGoals.map(g => ({
      ...g,
      milestones: g.milestones ? JSON.parse(g.milestones) : []
    }));

    const parsedHabits = lifeHabits.map(h => ({
      ...h,
      completedDates: h.completedDates ? JSON.parse(h.completedDates) : []
    }));

    const parsedNotes = knowledgeNotes.map(n => ({
      ...n,
      tags: n.tags ? JSON.parse(n.tags) : []
    }));

    const parsedUserProfile = userProfileData ? {
      ...userProfileData,
      activeDomains: userProfileData.activeDomains ? JSON.parse(userProfileData.activeDomains) : ['learning', 'work', 'goals']
    } : null;

    const parsedEvents = lifeEvents.map(e => ({
      ...e,
      metadata: e.metadata ? JSON.parse(e.metadata) : undefined
    }));

    res.json({
      subjects, lectures, tasks, obstacles, exams, studentNotes,
      projects, timeLogs, clients, invoices, contentPosts, notifications,
      // LifeOS
      lifeGoals: parsedGoals,
      lifeHabits: parsedHabits,
      healthMetrics,
      financeTransactions,
      familyMembers,
      familyEvents,
      knowledgeNotes: parsedNotes,
      userProfile: parsedUserProfile,
      lifeEvents: parsedEvents
    });
  } catch (error) {
    console.error("Failed to get sync data:", error);
    res.status(500).json({ error: 'Failed to sync data' });
  }
};

export const saveSyncData = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const {
      subjects, lectures, tasks, obstacles, exams, studentNotes,
      projects, timeLogs, clients, invoices, contentPosts, notifications,
      // LifeOS Entities
      lifeGoals, lifeHabits, healthMetrics, financeTransactions,
      familyMembers, familyEvents, knowledgeNotes, userProfile, lifeEvents,
      // Tombstones for synchronized deletions
      tombstones
    } = req.body;

    // Process Tombstones (Soft-Deletes for LifeOS & Hard-Deletes for legacy entities)
    if (tombstones && Array.isArray(tombstones)) {
      for (const t of (tombstones as TombstoneRecord[])) {
        if (!t.entityType || !t.entityId) continue;
        const deletedDate = t.deletedAt ? new Date(t.deletedAt) : new Date();

        switch (t.entityType.toLowerCase()) {
          case 'lifegoal':
          case 'goal':
            await prisma.lifeGoal.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'lifehabit':
          case 'habit':
            await prisma.lifeHabit.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'familymember':
            await prisma.familyMember.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'familyevent':
            await prisma.familyEvent.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'knowledgenote':
            await prisma.knowledgeNote.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'financetransaction':
            await prisma.financeTransaction.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'healthmetric':
            await prisma.healthMetric.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'lifeevent':
          case 'lifeeventrecord':
            await prisma.lifeEventRecord.updateMany({
              where: { id: t.entityId, userId },
              data: { deletedAt: deletedDate }
            }).catch(() => {});
            break;
          case 'task':
            await prisma.task.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'project':
            await prisma.project.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'subject':
            await prisma.subject.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'lecture':
            await prisma.lecture.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'obstacle':
            await prisma.obstacle.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'exam':
            await prisma.exam.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'studentnote':
            await prisma.studentNote.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'client':
            await prisma.client.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'timelog':
            await prisma.timeLog.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          case 'contentpost':
            await prisma.contentPost.deleteMany({
              where: { id: t.entityId, userId }
            }).catch(() => {});
            break;
          default:
            break;
        }
      }
    }

    // Student & Company Upserts
    if (subjects && Array.isArray(subjects)) {
      for (const s of subjects) {
        if (!s.id) continue;
        await prisma.subject.upsert({
          where: { id: s.id },
          update: { name: s.name, code: s.code, credits: s.credits, color: s.color },
          create: { id: s.id, name: s.name, code: s.code, credits: s.credits, color: s.color || '#6366f1', userId }
        }).catch(() => {});
      }
    }

    if (lectures && Array.isArray(lectures)) {
      for (const l of lectures) {
        if (!l.id || !l.subjectId) continue;
        await prisma.lecture.upsert({
          where: { id: l.id },
          update: { title: l.title, date: l.date, duration: l.duration, status: l.status, aiSummary: l.aiSummary },
          create: { id: l.id, title: l.title, date: l.date, duration: l.duration || 60, status: l.status || 'upcoming', aiSummary: l.aiSummary, subjectId: l.subjectId, userId }
        }).catch(() => {});
      }
    }

    if (tasks && Array.isArray(tasks)) {
      for (const t of tasks) {
        if (!t.id) continue;
        await prisma.task.upsert({
          where: { id: t.id },
          update: { title: t.title, status: t.status, priority: t.priority, type: t.type, dueDate: t.dueDate },
          create: { id: t.id, title: t.title, status: t.status || 'todo', priority: t.priority || 'medium', type: t.type || 'COMPANY', dueDate: t.dueDate, userId }
        }).catch(() => {});
      }
    }

    if (obstacles && Array.isArray(obstacles)) {
      for (const o of obstacles) {
        if (!o.id) continue;
        await prisma.obstacle.upsert({
          where: { id: o.id },
          update: { title: o.title, description: o.description, status: o.status, priority: o.priority },
          create: { id: o.id, title: o.title, description: o.description, status: o.status || 'open', priority: o.priority || 'high', userId }
        }).catch(() => {});
      }
    }

    if (exams && Array.isArray(exams)) {
      for (const e of exams) {
        if (!e.id || !e.subjectId) continue;
        await prisma.exam.upsert({
          where: { id: e.id },
          update: { title: e.title, date: e.date, time: e.time, type: e.type, weight: e.weight },
          create: { id: e.id, title: e.title, date: e.date, time: e.time, type: e.type || 'midterm', weight: e.weight, subjectId: e.subjectId, userId }
        }).catch(() => {});
      }
    }

    if (studentNotes && Array.isArray(studentNotes)) {
      for (const n of studentNotes) {
        if (!n.id) continue;
        await prisma.studentNote.upsert({
          where: { id: n.id },
          update: { title: n.title, content: n.content, tags: n.tags },
          create: { id: n.id, title: n.title, content: n.content, tags: n.tags, subjectId: n.subjectId, userId }
        }).catch(() => {});
      }
    }

    if (projects && Array.isArray(projects)) {
      for (const p of projects) {
        if (!p.id) continue;
        await prisma.project.upsert({
          where: { id: p.id },
          update: { title: p.title || p.name, description: p.description, status: p.status, progress: p.progress, dueDate: p.dueDate },
          create: { id: p.id, title: p.title || p.name, description: p.description, status: p.status || 'planning', progress: p.progress || 0, dueDate: p.dueDate, userId }
        }).catch(() => {});
      }
    }

    // 🌟 LifeOS Core Entities Upserts (Track 10A)
    if (lifeGoals && Array.isArray(lifeGoals)) {
      for (const g of lifeGoals) {
        if (!g.id) continue;
        const milestonesStr = g.milestones ? JSON.stringify(g.milestones) : null;
        await prisma.lifeGoal.upsert({
          where: { id: g.id },
          update: {
            title: g.title,
            domainId: g.domainId || 'goals',
            description: g.description,
            targetDate: g.targetDate,
            progress: g.progress || 0,
            status: g.status || 'active',
            milestones: milestonesStr,
            deletedAt: g.deletedAt ? new Date(g.deletedAt) : null
          },
          create: {
            id: g.id,
            title: g.title,
            domainId: g.domainId || 'goals',
            description: g.description,
            targetDate: g.targetDate,
            progress: g.progress || 0,
            status: g.status || 'active',
            milestones: milestonesStr,
            userId
          }
        }).catch(() => {});
      }
    }

    if (lifeHabits && Array.isArray(lifeHabits)) {
      for (const h of lifeHabits) {
        if (!h.id) continue;
        const completedDatesStr = h.completedDates ? JSON.stringify(h.completedDates) : null;
        await prisma.lifeHabit.upsert({
          where: { id: h.id },
          update: {
            title: h.title,
            domainId: h.domainId || 'health',
            frequency: h.frequency || 'daily',
            streak: h.streak || 0,
            isCompletedToday: !!h.isCompletedToday,
            completedDates: completedDatesStr,
            deletedAt: h.deletedAt ? new Date(h.deletedAt) : null
          },
          create: {
            id: h.id,
            title: h.title,
            domainId: h.domainId || 'health',
            frequency: h.frequency || 'daily',
            streak: h.streak || 0,
            isCompletedToday: !!h.isCompletedToday,
            completedDates: completedDatesStr,
            userId
          }
        }).catch(() => {});
      }
    }

    if (healthMetrics && Array.isArray(healthMetrics)) {
      for (const hm of healthMetrics) {
        if (!hm.id) continue;
        await prisma.healthMetric.upsert({
          where: { id: hm.id },
          update: {
            date: hm.date,
            waterCups: hm.waterCups || 0,
            workoutMinutes: hm.workoutMinutes || 0,
            sleepHours: hm.sleepHours || 7,
            mood: hm.mood || 'good',
            notes: hm.notes,
            deletedAt: hm.deletedAt ? new Date(hm.deletedAt) : null
          },
          create: {
            id: hm.id,
            date: hm.date,
            waterCups: hm.waterCups || 0,
            workoutMinutes: hm.workoutMinutes || 0,
            sleepHours: hm.sleepHours || 7,
            mood: hm.mood || 'good',
            notes: hm.notes,
            userId
          }
        }).catch(() => {});
      }
    }

    if (financeTransactions && Array.isArray(financeTransactions)) {
      for (const ft of financeTransactions) {
        if (!ft.id) continue;
        await prisma.financeTransaction.upsert({
          where: { id: ft.id },
          update: {
            title: ft.title,
            amount: Number(ft.amount) || 0,
            type: ft.type || 'expense',
            category: ft.category || 'عام',
            date: ft.date,
            deletedAt: ft.deletedAt ? new Date(ft.deletedAt) : null
          },
          create: {
            id: ft.id,
            title: ft.title,
            amount: Number(ft.amount) || 0,
            type: ft.type || 'expense',
            category: ft.category || 'عام',
            date: ft.date,
            userId
          }
        }).catch(() => {});
      }
    }

    if (familyMembers && Array.isArray(familyMembers)) {
      for (const fm of familyMembers) {
        if (!fm.id) continue;
        await prisma.familyMember.upsert({
          where: { id: fm.id },
          update: {
            name: fm.name,
            role: fm.role || 'other',
            notes: fm.notes,
            deletedAt: fm.deletedAt ? new Date(fm.deletedAt) : null
          },
          create: {
            id: fm.id,
            name: fm.name,
            role: fm.role || 'other',
            notes: fm.notes,
            userId
          }
        }).catch(() => {});
      }
    }

    if (familyEvents && Array.isArray(familyEvents)) {
      for (const fe of familyEvents) {
        if (!fe.id) continue;
        await prisma.familyEvent.upsert({
          where: { id: fe.id },
          update: {
            title: fe.title,
            date: fe.date,
            category: fe.category || 'gathering',
            isCompleted: !!fe.isCompleted,
            deletedAt: fe.deletedAt ? new Date(fe.deletedAt) : null
          },
          create: {
            id: fe.id,
            title: fe.title,
            date: fe.date,
            category: fe.category || 'gathering',
            isCompleted: !!fe.isCompleted,
            userId
          }
        }).catch(() => {});
      }
    }

    if (knowledgeNotes && Array.isArray(knowledgeNotes)) {
      for (const kn of knowledgeNotes) {
        if (!kn.id) continue;
        const tagsStr = kn.tags ? JSON.stringify(kn.tags) : null;
        await prisma.knowledgeNote.upsert({
          where: { id: kn.id },
          update: {
            title: kn.title,
            category: kn.category || 'عام',
            content: kn.content || '',
            tags: tagsStr,
            domainId: kn.domainId || 'knowledge',
            deletedAt: kn.deletedAt ? new Date(kn.deletedAt) : null
          },
          create: {
            id: kn.id,
            title: kn.title,
            category: kn.category || 'عام',
            content: kn.content || '',
            tags: tagsStr,
            domainId: kn.domainId || 'knowledge',
            userId
          }
        }).catch(() => {});
      }
    }

    if (userProfile) {
      const activeDomainsStr = userProfile.activeDomains ? JSON.stringify(userProfile.activeDomains) : JSON.stringify(['learning', 'work', 'goals']);
      await prisma.userProfileData.upsert({
        where: { userId },
        update: {
          persona: userProfile.persona || 'polymath',
          activeDomains: activeDomainsStr,
          hasCompletedOnboarding: !!userProfile.hasCompletedOnboarding
        },
        create: {
          id: `up-${userId}`,
          userId,
          persona: userProfile.persona || 'polymath',
          activeDomains: activeDomainsStr,
          hasCompletedOnboarding: !!userProfile.hasCompletedOnboarding
        }
      }).catch(() => {});
    }

    if (lifeEvents && Array.isArray(lifeEvents)) {
      for (const le of lifeEvents.slice(0, 50)) {
        if (!le.id) continue;
        const metadataStr = le.metadata ? JSON.stringify(le.metadata) : null;
        await prisma.lifeEventRecord.upsert({
          where: { id: le.id },
          update: {
            domainId: le.domainId || 'goals',
            type: le.type,
            title: le.title,
            description: le.description,
            metadata: metadataStr,
            timestamp: le.timestamp || new Date().toISOString()
          },
          create: {
            id: le.id,
            domainId: le.domainId || 'goals',
            type: le.type,
            title: le.title,
            description: le.description,
            metadata: metadataStr,
            timestamp: le.timestamp || new Date().toISOString(),
            userId
          }
        }).catch(() => {});
      }
    }

    res.json({ message: 'Sync saved successfully', timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Failed to save sync data:", error);
    res.status(500).json({ error: 'Failed to save sync data' });
  }
};
