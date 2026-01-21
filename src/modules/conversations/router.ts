import { Router } from 'express';

import controller from './ConversationController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

router.route('/')
    .post(
        authMiddleWare,
        controller.create,
    );

router.route('/multimedia')
    .post(
        authMiddleWare,
        controller.multimediaChat,
    );

router.route('/')
    .get(
        authMiddleWare,
        controller.getChatThreads,
    );

router.route('/:conversationId')
    .get(
        authMiddleWare,
        controller.getChatHistory,
    );
export default router;
