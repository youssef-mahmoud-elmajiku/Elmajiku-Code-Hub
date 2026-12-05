import { Router } from 'express';
import { getSyncData, saveSyncData } from '../controllers/sync.controller';
import { verifyToken } from '../middleware/auth';

const router = Router();

router.use(verifyToken);
router.get('/', getSyncData);
router.post('/', saveSyncData);

export default router;
