import { Router } from 'express';
import controller from './LessonController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

/**
 * @swagger
 * /api/lessons/{id}:
 *   patch:
 *        description: Added status("completed" or "incomplete")
 *        parameters:
 *           - in: path
 *             name: id
 *             schema:
 *              type: string
 *              required: true
 *              description: originalId of the lesson
 *        tags: [LESSON]
 *        requestBody:
 *              description: Enter status.
 *              required: true
 *              content:
 *                 application/json:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -status:
 *                        properties:
 *                          status:
 *                              type: string
 *                              example: completed
 *        responses:
 *                  200:
 *                      description: Lesson status updated successfully
 */
router.route('/:id')
    .patch(
        authMiddleWare,
        controller.patch,
    );

export default router;
