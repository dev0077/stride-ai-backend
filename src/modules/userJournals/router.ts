import { Router } from 'express';
import controller from './UserJournalController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

router.route('/')
    .post(
        authMiddleWare,
        controller.create,
    );

router.route('/')
    .put(
        authMiddleWare,
        controller.update,
    );

router.route('/conversation')
    .post(
        authMiddleWare,
        controller.createConversation,
    );
router.route('/:userId/:duration?')
    .get(
        authMiddleWare,
        controller.list,
    );

router.route('/summary')
    .post(
        authMiddleWare,
        controller.summary,
    );

export default router;
