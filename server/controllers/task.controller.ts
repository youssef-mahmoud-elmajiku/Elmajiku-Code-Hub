import { Request, Response } from 'express';
import prisma from '../config/db';

export const getTasks = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const role = (req as any).user.role;

    // Multi-tenant isolation: strictly fetch tasks belonging to this user
    const tasks = await prisma.task.findMany({ where: { userId } });
      
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { title, type, priority } = req.body;

    const task = await prisma.task.create({
      data: {
        title,
        type: type || 'COMPANY',
        priority: priority || 'MEDIUM',
        userId
      }
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
};
