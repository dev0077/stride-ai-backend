import { Router } from 'express';
import validationHandler from '../../libs/validationHandler';
import controller from './UserPreferenceController';
import validation from './validation';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

router.route('/')
    .post(
        validationHandler(validation.create as any),
        authMiddleWare,
        controller.create,
    );

export default router;
