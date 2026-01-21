/* eslint-disable class-methods-use-this */
import * as bcrypt from 'bcrypt';
import { SystemResponse } from '../../libs/response-handler';
import IUser from './IUser';
import { Nullable } from '../../libs/nullable';
import CacheManager from '../../libs/cache/CacheManager';
import patternMatecherhelper from './helper/PatternMatecherHelper';
import * as constants from '../../config/constants';
import { Services } from '../../services/constants';
import UserPreferenceService from '../userPreference/UserPreferenceService';
import UserService from './UserService';

class UserController {
    private static instance;

    public static getInstance() {
        if (!UserController.instance) {
            UserController.instance = new UserController();
        }

        return UserController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public list = async (req, res, next): Promise<IUser[]> => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const { limit, skip } = req.query;

            // for user service - fetch
            const result = await moduleService.list(limit, skip, { password: 0 });
            if (!result.length) {
                logger.debug({ message: 'Data not found', option: [], data: [] });

                return next(SystemResponse.badRequestError('Data not found', ''));
            }
            logger.info({ message: 'List of Users', data: [], option: [] });
            return res.send(SystemResponse.success('List of Users ', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public create = async (req, res) => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const {
                email, password, first_name: firstName, last_name: lastName,
            } = req.body;
            const hashPassword = await bcrypt.hash(password, constants.BCRYPT_SALT_ROUNDS);
            const result = await moduleService.create({
                email,
                password: hashPassword,
                first_name: firstName,
                last_name: lastName,
            });
            logger.info({ messgae: 'User Created Successfully', data: [], option: [] });
            return res.send(SystemResponse.success('User created', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public get = async (req, res): Promise<Nullable<IUser>> => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const { id } = req.params;
            const result = await moduleService.get({ _id: id });
            logger.info({ messgae: 'User found', data: [] });
            return res.send(SystemResponse.success('User found', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public getMe = async (req, res): Promise<Nullable<IUser>> => {
        const { locals: { logger, user }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const result = await moduleService.get({ email: user.data.email }, { password: 0 });
            logger.info({ messgae: 'User found', data: [] });
            return res.send(SystemResponse.success('User found', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public update = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const data = req.body;
            const userId = user.data.id;
            const result = await moduleService.update(userId, data);
            logger.info({ messgae: 'User updated', data: [] });
            return res.send(SystemResponse.success('User updated successfully', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    public userAvatarAndVoiceUpdation = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        const userGenerationService = services.get(Services.USER_GENERATION_SERVICE);
        try {
            const userGenerationId = req.params.generation_id;
            const userGenerationData = await userGenerationService.get({ _id: userGenerationId });

            const userId = user.data.id;
            let itemsToUpdate = {};
            if (userGenerationData.image) {
                itemsToUpdate = {
                    image: {
                        avatar: userGenerationData.image.avatar_image,
                        generation_id: userGenerationId,
                    },
                };
            } else {
                itemsToUpdate = {
                    voice: {
                        cloned_voice_id: userGenerationData.voice.cloned_voice_id,
                        name: userGenerationData.voice.name,
                        sample: userGenerationData.voice.ai_cloned_voice,
                        generation_id: userGenerationId,
                    },
                };
            }
            const result = await moduleService.update(userId, itemsToUpdate);
            logger.info({ messgae: 'User updated', data: [] });
            return res.send(SystemResponse.success('User updated successfully', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public delete = async (req, res) => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);
        try {
            const { id } = req.body;
            const result = await moduleService.delete({
                id,
            });
            logger.info({ messgae: 'User deleted', data: [], option: [] });
            return res.send(SystemResponse.success('User deleted', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };

    // eslint-disable-next-line class-methods-use-this
    public async SetRedisValue(req, res) {
        const result = {
            value: req.body.value,
            key: req.body.key,
        };
        await CacheManager.setEx(result.key, 3600, JSON.stringify(result.value), '');
        return res.send(SystemResponse.success('Redis Value set', result.value));
    }

    // eslint-disable-next-line class-methods-use-this
    public async GetRedisValue(req, res) {
        const { key } = req.body;
        const getResponse = await CacheManager.get(key, '');
        res.send(SystemResponse.success('Redis Value get', patternMatecherhelper(getResponse)));
    }

    // eslint-disable-next-line class-methods-use-this
    public registration = async (req, res, next) => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.USER_SERVICE);

        try {
            const {
                email, password, firstName, lastName,
            } = req.body;
            const lowerCaseEmail = email.toLowerCase();
            const hashPassword = await bcrypt.hash(
                password,
                constants.BCRYPT_SALT_ROUNDS,
            );
            // third party services check
            // const response = await availableServices
            //     .initializedService
            //     .get(NotificationService.templateId.registration);
            const result = await moduleService.create({
                email: lowerCaseEmail,
                password: hashPassword,
                first_name: firstName,
                last_name: lastName,
            });

            const data = result.toObject();
            delete data.password;
            logger.info({
                message: 'User registered',
                data: [],
                option: [],
            });
            return res.send(
                SystemResponse.success('User registered successfully!', data),
            );
        } catch (err) {
            logger.error({
                message: err.message,
                option: [{ Error: err.stack }],
            });
            return next(err);
        }
    };

    public getPreferences = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        try {
            const { courseId } = req.params;
            // eslint-disable-next-line max-len
            const queryObj = courseId ? { userId: user.data.id, courseId } : { userId: user.data.id };
            const userPreferences = (
                await userPreferenceService.get(queryObj)
            )?.toJSON();
            if (!userPreferences) {
                logger.info({ messgae: 'User Preference does not Exists', data: [], option: [] });
                return res.send(SystemResponse.badRequestError('Error', 'User Preference does not Exists'));
            }

            logger.info({ messgae: 'User Preference Exists', data: [], option: [] });
            return res.send(SystemResponse.success('User Preference', userPreferences));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };

    public getPreferencesV1 = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        try {
            const { id, type } = req.params;
            // eslint-disable-next-line max-len
            let queryObj;
            if (type === 'course') {
                queryObj = { userId: user.data.id, courseId: id };
            } else if (type === 'conversations') {
                queryObj = {
                    userId: (user.data.id),
                    conversationId: (id),
                };
            } else {
                queryObj = { userId: user.data.id };
            }
            const userPreferences = (
                await userPreferenceService.get(queryObj)
            )?.toJSON();
            if (!userPreferences) {
                logger.info({ messgae: 'User Preference does not Exists', data: [], option: [] });
                return res.send(SystemResponse.badRequestError('Error', 'User Preference does not Exists'));
            }

            logger.info({ messgae: 'User Preference Exists', data: [], option: [] });
            return res.send(SystemResponse.success('User Preference', userPreferences));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };

    public addPreferences = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const userService: UserService = services.get(
            Services.USER_SERVICE,
        );
        try {
            const { preferences, courseId = null, conversationId = null } = req.body;
            const userId = user.data.id;
            const query: any = { userId };
            if (courseId) {
                query.courseId = courseId;
            } else if (conversationId) {
                query.conversationId = conversationId;
            } else {
                query.type = 'GLOBAL';
            }

            const userPreferences = await userPreferenceService.get(query);

            let userPrefObj;
            if (courseId) {
                userPrefObj = {
                    userId,
                    preferences,
                    courseId,
                    type: 'COURSE',
                };
            } else if (conversationId) {
                userPrefObj = {
                    userId,
                    preferences,
                    conversationId,
                    type: 'CONVERSATIONS',
                };
            } else {
                userPrefObj = {
                    userId,
                    preferences,
                    type: 'GLOBAL',
                };
            }

            if (!userPreferences) {
                const result = await userPreferenceService.create(userPrefObj);
                await userService.updateByField({ _id: userId }, { hasPreferences: true });
                return res.send(SystemResponse.success('User Preference created', result));
            }

            const result = await userPreferenceService.update(
                query,
                userPrefObj,
            );
            if (result) {
                await userService.updateByField({ _id: userId }, { hasPreferences: true });
            }
            logger.info({ messgae: 'User Preference Added Successfully', data: [], option: [] });
            return res.send(SystemResponse.success('User Preference Added', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };
}

export default UserController.getInstance();
