import { Router } from 'express';
import { getProjects, createProject } from '../controllers/project.controller';
import { verifyToken } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';

const router = Router();

router.use(verifyToken);

router.get('/', getProjects);
// Only Managers and Owners can create projects
router.post('/', requireRole(['OWNER', 'MANAGER']), createProject);

export default router;
