import { Router } from 'express';
import controller from './ComprehensiveController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();
/** Use to set and get redis value */

/**
 * @swagger
 * securityDefinitions:
 *  APIKeyHeader:
 *     type: apiKey
 *     in: header
 *     name: Authorization
 */

/**
 * @swagger
 * definitions:
 *   ComprehensiveSchema:
 *        properties:
 *             id:
 *                  type: string
 *             originalId:
 *                  type: string
 *             name:
 *                  type: string
 *             description:
 *                  type: string
 *             createdAt:
 *                  type: string
 *             deletedAt:
 *                  type: string
 *   Comprehensives:
 *        type: array
 *        item:
 *        $ref: '#/definitions/ComprehensiveSchema'
 *   Comprehensive:
 *        type: array
 *        $ref: '#/definitions/ComprehensiveSchema'
 *   ComprehensiveListResponse:
 *        properties:
 *             message:
 *                  type: string
 *                  example: Success
 *             status:
 *                  type: integer
 *                  example: 200
 *             data:
 *                  $ref: '#/definitions/Comprehensive'
 *   ComprehensiveByIdGetResponse:
 *        properties:
 *             message:
 *                  type: string
 *                  example: Success
 *             status:
 *                  type: integer
 *                  example: 200
 *             data:
 *                  $ref: '#/definitions/Comprehensive'
 */

/**
 * @swagger
 * /api/comprehensives/:
 *   get:
 *        tags: [Comprehensive]
 *        description: Returns all Comprehensives
 *        security:
 *             - bearerAuth: []
 *        parameters:
 *           - in: query
 *             name: limit
 *           - in: query
 *             name: skip
 *        responses :
 *             200:
 *                  description: Array of Comprehensives
 *                  schema:
 *                       $ref: '#/definitions/ComprehensiveListResponse'
 */
router.route('/')
    .get(
        // validationHandler(validation.list as any),
        authMiddleWare,
        controller.list,
    );

export default router;
