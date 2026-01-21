import { Router } from 'express';
import controller from './JournalWeeklyReportController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

router.route('/:userId')
    .get(
        authMiddleWare,
        controller.create,
    );

export default router;