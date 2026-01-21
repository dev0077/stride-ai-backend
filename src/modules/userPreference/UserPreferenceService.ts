import IUserPreferenceModel from './repository/IUserPreferenceModel';
import UserPreferenceRepository from './repository/UserPreferenceRepository';
import { USER_PREFERENCES } from '../../config/constants';

class UserPreferenceService {
    private userPreferenceRepository: UserPreferenceRepository;

    public constructor() {
        this.userPreferenceRepository = new UserPreferenceRepository();
    }

    public async create(query): Promise<IUserPreferenceModel> {
        return this.userPreferenceRepository.create(query);
    }

    public async get(query): Promise<IUserPreferenceModel> {
        return this.userPreferenceRepository.get(query);
    }

    public async list(query): Promise<IUserPreferenceModel[]> {
        return this.userPreferenceRepository.list(query);
    }

    public async update(option, query): Promise<IUserPreferenceModel> {
        return this.userPreferenceRepository.update(option, query);
    }

    public async getUserPreferencesPrompt(
        userId: string,
        id?: string,
        type?: string,
    ): Promise<any> {
        let queryObj;
        queryObj = id ? { userId, courseId: id, type: 'COURSE' } : { userId, type: 'GLOBAL' };
        if (type === 'conversation' && id) {
            queryObj = { userId, conversationId: id, type: 'CONVERSATIONS' };
        }
        const userPreference = await this.userPreferenceRepository.get(queryObj);

        if (!userPreference) {
            throw new Error('User Preference not found!');
        }

        return userPreference.preferences.reduce((acc, { category, value }) => {
            switch (category) {
            case USER_PREFERENCES.LEARNING_LEVEL:
                return { ...acc, learning_level: value[0] };
            case USER_PREFERENCES.DEPTH:
                return { ...acc, depth: value[0] };
            case USER_PREFERENCES.LEARNING_STYLE:
                return { ...acc, learning_style: value };
            case USER_PREFERENCES.COMMUNICATION:
                return { ...acc, communication_style: value };
            case USER_PREFERENCES.TONE_STYLE:
                return { ...acc, tone_style: value };
            case USER_PREFERENCES.REASONING:
                return { ...acc, reasoning_framework: value };
            default:
                return acc;
            }
        }, {});
    }
}

export default UserPreferenceService;
