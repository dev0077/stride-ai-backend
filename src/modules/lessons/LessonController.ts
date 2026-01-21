import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';

class LessonController {
    private static instance;

    public static getInstance() {
        if (!LessonController.instance) {
            LessonController.instance = new LessonController();
        }
        return LessonController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public patch = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const moduleService = services.get(Services.LESSON_SERVICE);
        try {
            const { status } = req.body;
            const { id } = req.params;
            const userId = user.data.id;

            const result = await moduleService.patch({ _id: id, userId }, { status });
            logger.info({ messgae: 'Lesson status changed', data: [], option: [] });
            return res.send(SystemResponse.success('Lesson status updated successfully', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };
}

export default LessonController.getInstance();
