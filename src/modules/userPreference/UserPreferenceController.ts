import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';

class UserPreferenceController {
    private static instance;

    public static getInstance() {
        if (!UserPreferenceController.instance) {
            UserPreferenceController.instance = new UserPreferenceController();
        }
        return UserPreferenceController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public create = async (req, res) => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_PREFERENCE_SERVICE);
        try {
            const {
                userId, preferences,
            } = req.body;

            const userPreferences = await moduleService.get({ userId });
            if (userPreferences) {
                logger.info({ messgae: 'User Preference already Exists', data: [], option: [] });
                return res.send(SystemResponse.success('User Preference already Exists', userPreferences));
            }

            const result = await moduleService.create({
                userId,
                preferences,
            });
            logger.info({ messgae: 'User Preference Created Successfully', data: [], option: [] });
            return res.send(SystemResponse.success('User Preference created', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };
}

export default UserPreferenceController.getInstance();
