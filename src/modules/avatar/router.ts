/* eslint-disable max-len */
import { Router } from 'express';
import * as fs from 'fs';
import * as multer from 'multer';
import avatarController from './AvatarController';
import authMiddleWare from '../../middleware/authMiddleWare';

const router = Router();
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const directory = `./public/audio-files/${req.body.userId}`;

        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, { recursive: true });
        }

        cb(null, directory);
    },
    filename(req, file, cb) {
        cb(null, file.originalname);
    },
});

const upload = multer({ storage });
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
 * /api/avatar:
 *   post:
 *        description: Generate Avatars Using getImg API
 *        tags: [AVATAR GENERATOR]
 *        requestBody:
 *              description: Enter fields for avatar generation.
 *              required: true
 *              content:
 *                 application/json:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -gender
 *                          -skinTone
 *                          -imageStyle
 *                          -image
 *                        properties:
 *                          gender:
 *                              type: string
 *                          skinTone:
 *                              type: string
 *                          imageStyle:
 *                              type: string
 *                          image:
 *                              type: string
 *        responses:
 *                  200:
 *                      status: success
 */
router.route('/')
    .post(
        authMiddleWare,
        avatarController.create,
    );

/**
 * @swagger
 * /api/avatar/cloning:
 *   post:
 *        description: Generate Avatars Using getImg API
 *        tags: [AVATAR GENERATOR]
 *        requestBody:
 *              description: Enter fields for avatar generation. Image and voice data depends on type value `imageGeneration`, `voiceGeneration`
 *              required: true
 *              content:
 *                 multipart/form-data:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -type
 *                          -userId
 *                        properties:
 *                          originalImage:
 *                              type: string
 *                          userId:
 *                              type: string
 *                          aiGeneratedImage:
 *                              type: string
 *                          textMsg:
 *                              type: string
 *                          type:
 *                              type: string
 *                          voice:
 *                              type: file
 *        responses:
 *                  200:
 *                      status: success
 */
router.route('/cloning')
    .post(
        authMiddleWare,
        upload.single('voice'),
        avatarController.voiceCloning,
    );

/**
 * @swagger
 * /api/avatar/cloning/preview:
 *   post:
 *        description: Generate Avatars Using getImg API
 *        tags: [AVATAR GENERATOR]
 *        requestBody:
 *              description: Enter fields for avatar generation.
 *              required: true
 *              content:
 *                 application/json:
 *                    schema:
 *                        type: object
 *                        required:
 *                          -userId
 *                          -textMsg
 *                          -cloneId
 *                        properties:
 *                          userId:
 *                              type: string
 *                          textMsg:
 *                              type: string
 *                          cloneId:
 *                              type: string
 *        responses:
 *                  200:
 *                      status: success
 */
router.route('/cloning/preview')
    .post(
        authMiddleWare,
        avatarController.previewVoiceClone,
    );

/**
 * @swagger
 * /api/avatar/usergenerations/{userId}:
 *   get:
 *        description: Get users generations data
 *        parameters:
 *           - in: path
 *             name: userId
 *             schema:
 *              type: string
 *              required: true
 *              description: _id of the users
 *        tags: [AVATAR GENERATOR]
 *        responses:
 *                  200:
 *                      description: Avatar images fetched and voices fetched.
 */
router.route('/usergenerations/:userId')
    .get(
        authMiddleWare,
        avatarController.fetchUserGenerations,
    )

export default router;
