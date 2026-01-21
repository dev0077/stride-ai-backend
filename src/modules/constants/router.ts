import { Router } from 'express';
import controller from './ConstantsController';
import validation from './validation';
import validationHandler from '../../libs/validationHandler';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

router.route('/:type')
    .get(
        validationHandler(validation.list as any),
        authMiddleWare,
        controller.list,
    );

export default router;

