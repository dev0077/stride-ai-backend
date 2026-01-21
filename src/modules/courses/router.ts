import { Router } from 'express';

import courseController from './CourseController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();

/**
 * @swagger
 * /api/courses:
 *   post:
 *        description: Add course intent
 *        tags: [COURSE]
 *        requestBody:
 *              description: Enter intent.
 *              required: true
 *              content:
 *                 application/json:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -intent:
 *                        properties:
 *                          intent:
 *                              type: string
 *                              example: "/plan I want to learn Python"
 *        responses:
 *                  200:
 *                      description: Course created successfully
 */
router.route('/')
    .post(
        authMiddleWare,
        courseController.createV1,
    );

/**
 * @swagger
 * /api/courses/{id}:
 *   get:
 *        description: Get course data
 *        parameters:
 *           - in: path
 *             name: id
 *             schema:
 *              type: string
 *              required: true
 *              description: originalId of the course
 *        tags: [COURSE]
 *        responses:
 *                  200:
 *                      description: Course fetched successfully
 */
router.route('/:id')
    .get(
        authMiddleWare,
        courseController.get,
    );

/**
 * @swagger
 * /api/courses/{id}:
 *   put:
 *        description: Get course data
 *        parameters:
 *           - in: path
 *             name: id
 *             schema:
 *              type: string
 *              required: true
 *              description: Id of the course
 *        tags: [COURSE]
 *        responses:
 *                  200:
 *                      description: Course updated successfully
 */
router.route('/:id')
    .put(
        authMiddleWare,
        courseController.update,
    );

/**
 * @swagger
 * /api/courses/{id}:
 *   patch:
 *        description: Added status("completed" or "incomplete")
 *        parameters:
 *           - in: path
 *             name: id
 *             schema:
 *              type: string
 *              required: true
 *              description: originalId of the course
 *        tags: [COURSE]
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
 *                      description: course status updated successfully
 */
router.route('/:id')
    .patch(
        authMiddleWare,
        courseController.patch,
    );

/**
 * @swagger
 * /api/courses/:
 *   get:
 *        tags: [COURSE]
 *        description: Returns all Courses
 *        security:
 *             - bearerAuth: []
 *        parameters:
 *           - in: query
 *             name: limit
 *           - in: query
 *             name: skip
 *        responses :
 *             200:
 *                  description: Array of Courses
 */
router.route('/')
    .get(
        authMiddleWare,
        courseController.list,
    );

/**
 * @swagger
 * /api/courses/progress/{id}:
 *   post:
 *        description: continue progress on course
 *        parameters:
 *           - in: path
 *             name: id
 *             schema:
 *              type: string
 *              required: true
 *              description: originalId of the course
 *        tags: [COURSE]
 *        requestBody:
 *              description: Enter intent.
 *              required: true
 *              content:
 *                 application/json:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -intent:
 *                        properties:
 *                          intent:
 *                              type: string
 *                              example: "/continue"
 *        responses:
 *                  200:
 *                      description: Lesson Progress
 */
router.route('/progress/:id')
    .post(
        authMiddleWare,
        courseController.startCourseProgress,
    );

router.route('/progress/v1/:id')
    .post(
        authMiddleWare,
        courseController.startCourseProgressV1,
    );

router.route('/query/:id')
    .post(
        authMiddleWare,
        courseController.postQuery,
    );

router.route('/query/v1/:id')
    .post(
        authMiddleWare,
        courseController.postQueryV1,
    );

export default router;
