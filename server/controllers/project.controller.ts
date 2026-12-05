import { Request, Response } from 'express';
import prisma from '../config/db';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const role = (req as any).user.role;
    const userId = (req as any).user.userId;

    // Multi-tenant isolation: strictly fetch projects belonging to this user
    const projects = await prisma.project.findMany({ where: { userId } });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { title, description } = req.body;

    const project = await prisma.project.create({
      data: {
        title,
        description,
        userId
      }
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
};
