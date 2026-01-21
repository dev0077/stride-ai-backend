import { Router } from 'express';
import { SystemResponse } from './libs/response-handler';
import userRouter from './modules/user/router';
import constantRouter from './modules/constants/router';
import courseRouter from './modules/courses/router';
import chatHistory from './modules/conversations/router';
import lessonRouter from './modules/lessons/router';
import userPreferenceRouter from './modules/userPreference/router';
import comprehensiveRouter from './modules/comprehensive/router';
import avatarRouter from './modules/avatar/router';
import initServiceMiddleware from './middleware/initServiceMiddleware';
import userJournalRouter from './modules/userJournals/router';
import { Services } from './services/constants';
import JournalWeeklyReportRouter from './modules/JournalWeeklyRreports/router';
const appInfo = require('../package.json');

const router = Router();
/**
 * @swagger
 * /api/version:
 *   get:
 *     tags:
 *       - General
 *     description: Get Version
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: Version Response
 *         schema:
 *           type: object
 *           properties:
 *             version:
 *               type: string
 *               description: Version of the API.
 *             description:
 *               type: string
 *               description: Description of the API.
 *             name:
 *               type: string
 *               description: Name of the API.
 */
router.get('/version', (req, res) => {
    try {
        const { version, name, description } = appInfo;
        return res.json({
            description,
            name,
            version,
        });
    } catch (err) {
        return res.send(SystemResponse.internalServerError);
    }
});

/**
 * @swagger
 * /api/health-check:
 *   get:
 *     tags:
 *       - General
 *     description: Health Check for Kuberenetes
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: I am OK
 */
router.get('/health-check', (req, res) => {
    res.send('I am OK');
});

router.use('/users', initServiceMiddleware([Services.USER_SERVICE, Services.USER_PREFERENCE_SERVICE, Services.USER_GENERATION_SERVICE]), userRouter);
router.use('/courses', initServiceMiddleware([Services.OPEN_AI, Services.COURSE_SERVICE, Services.LESSON_SERVICE, Services.USER_SERVICE, Services.USER_PREFERENCE_SERVICE]), courseRouter);
router.use('/comprehensives', initServiceMiddleware([Services.COMPREHENSIVE_SERVICE]), comprehensiveRouter);
router.use('/userPreferences', initServiceMiddleware([Services.USER_PREFERENCE_SERVICE]), userPreferenceRouter);
router.use('/lessons', initServiceMiddleware([Services.LESSON_SERVICE]), lessonRouter);
router.use('/conversations', initServiceMiddleware([Services.OPEN_AI, Services.CHAT_HISTORY_SERVICE, Services.USER_PREFERENCE_SERVICE, Services.COMPREHENSIVE_SERVICE]), chatHistory);
router.use('/avatar', initServiceMiddleware([Services.GETIMG_SERVICE, Services.PLAYHT_SERVICE, Services.USER_SERVICE, Services.USER_GENERATION_SERVICE]), avatarRouter);
router.use('/constants', initServiceMiddleware([Services.CONSTANTS_SERVICE]), constantRouter);
router.use('/usersJournal', initServiceMiddleware([Services.OPEN_AI, Services.CHAT_HISTORY_SERVICE, Services.USER_JOURNAL_SERVICE, Services.CONSTANTS_SERVICE]), userJournalRouter);
router.use('/journalWeeklyReport', initServiceMiddleware([Services.OPEN_AI, Services.USER_JOURNAL_SERVICE, Services.JOURNAL_WEEKLY_REPORT_SERVICE]), JournalWeeklyReportRouter);
export default router;
