import { Router } from 'express';
import { getTasks, createTask } from '../controllers/task.controller';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.use(verifyToken);

router.get('/', getTasks);
router.post('/', createTask);

export default router;
