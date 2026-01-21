/* eslint-disable consistent-return */
/* eslint-disable class-methods-use-this */
import { Readable } from 'stream';
import { cloneDeep } from 'lodash';
import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';
import CourseService from './CourseService';
import LessonService from '../lessons/LessonService';
import { OpenAiService } from '../../services';
import * as createCourseSystemPrompt from '../../libs/prompts/create-course-system-prompt.json';
import * as courseProgressSystemPrompt from '../../libs/prompts/course-progress-system-prompt.json';
import * as courseQuerySystemPrompt from '../../libs/prompts/course-query-system-prompt.json';
import UserPreferenceService from '../userPreference/UserPreferenceService';

class CourseController {
    public create = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const userId = user.data.id;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        try {
            const prompt = cloneDeep(createCourseSystemPrompt);
            try {
                const userPreference = await userPreferenceService.getUserPreferencesPrompt(
                    userId,
                );
                prompt.ai_tutor.student_preferences = {
                    ...prompt.ai_tutor.student_preferences,
                    ...userPreference,
                };
            } catch (e) {
                return res.send(SystemResponse.badRequestError('User Preference not found!', 'Save User Preference first'));
            }

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];
            const chatCompletion = await openAI.chatComplete(messages);
            const { content } = chatCompletion.choices[0].message;
            const { course_plan: coursePlan } = JSON.parse(content);

            const course = await courseService.create({
                name: coursePlan.name,
                description: coursePlan.description,
                userId,
            });

            await lessonService.bulkCreate(
                coursePlan.lessons.map((lesson, index) => ({
                    ...lesson,
                    courseId: course.id,
                    userId,
                    order: index,
                })),
            );
            const currUserPreferences = await userPreferenceService.get({ userId, type: 'GLOBAL' });
            await userPreferenceService.create({
                preferences: currUserPreferences.preferences,
                userId,
                type: 'COURSE',
                courseId: course.id,
            });
            return res.send(SystemResponse.success('Course created successfully', course));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public createV1 = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const userId = user.data.id;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        try {
            const prompt = cloneDeep(createCourseSystemPrompt);
            const functionName = 'createCourse';
            try {
                const userPreference = await userPreferenceService.getUserPreferencesPrompt(
                    userId,
                );
                prompt.ai_tutor.student_preferences = {
                    ...prompt.ai_tutor.student_preferences,
                    ...userPreference,
                };
            } catch (e) {
                return res.send(SystemResponse.badRequestError('User Preference not found!', 'Save User Preference first'));
            }

            const messages: any = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];

            const functions = openAI.callingFunction(functionName);

            const chatCompletion = await openAI.chatCompleteFunctionCalling(
                messages,
                functions,
            );

            const { function_call: functionCall, content } = chatCompletion.choices[0].message;

            if (!(functionCall && functionCall.name === functionName) && content) {
                return res.send(SystemResponse.badRequestError(content, 'Please try again'));
            }

            const { arguments: functionArguments } = functionCall;
            const {
                name: courseName,
                description: courseDescription,
                lessons,
            } = JSON.parse(functionArguments);

            if (!(courseName && lessons && courseDescription) || (lessons && lessons.length === 0) || (courseDescription && courseDescription === '')) {
                return res.send(SystemResponse.badRequestError('Please pass correct intent', 'Please try again'));
            }
            const course = await courseService.create({
                name: courseName,
                description: courseDescription,
                userId,
            });

            await lessonService.bulkCreate(
                lessons.map((lesson, index) => ({
                    ...lesson,
                    courseId: course.id,
                    userId,
                    order: index,
                })),
            );

            const savedLessons = await lessonService.list(
                { courseId: course.id },
                { sort: { order: 1 } },
            );

            messages.push({
                role: 'function',
                name: functionCall.name,
                content: JSON.stringify({
                    ...course,
                    lessons: savedLessons,
                }),
            });

            const currUserPreferences = await userPreferenceService.list({ userId });
            const preferenceData = currUserPreferences.filter((ele) => (ele.type === 'COURSE'));
            if (!preferenceData.length) {
                await userPreferenceService.create({
                    preferences: currUserPreferences[0].preferences,
                    userId,
                    type: 'COURSE',
                    courseId: course.id,
                });
            }
            return res.send(SystemResponse.success('Course created successfully', course));
        } catch (err) {
            logger.error(err);
            return res.send(err.status, SystemResponse.internalServerError(err.message, err));
        }
    };

    public update = async (req, res) => {
        const { params: { id: courseId } } = req;
        const { locals: { logger, user }, services } = res;

        const userId = user.data.id;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);
        try {
            const coursePref = await userPreferenceService.get({ userId, courseId, type: 'COURSE' });
            if (!coursePref) {
                const userGlobalPref = await userPreferenceService.get({ userId, type: 'GLOBAL' });
                if (!userGlobalPref) {
                    return res.send(SystemResponse.badRequestError('User Global Preference not found!', 'Save User Preference first'));
                }
                await userPreferenceService.create({
                    preferences: userGlobalPref.preferences, userId, type: 'COURSE', courseId,
                });
            }
            const existingCourse = await courseService.get({ _id: courseId });

            const intent = `/plan ${existingCourse.name}`;

            const prompt = cloneDeep(createCourseSystemPrompt);
            try {
                const userPreference = await userPreferenceService.getUserPreferencesPrompt(
                    userId,
                    courseId,
                );
                prompt.ai_tutor.student_preferences = {
                    ...prompt.ai_tutor.student_preferences,
                    ...userPreference,
                };
            } catch (e) {
                return res.send(SystemResponse.badRequestError('User Preference not found!', 'Save User Preference first'));
            }
            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];
            const chatCompletion = await openAI.chatComplete(messages);
            const { content } = chatCompletion.choices[0].message;
            const { course_plan: coursePlan } = JSON.parse(content);

            const courseObj = {
                name: coursePlan.name,
                description: coursePlan.description,
                userId,
            };

            await lessonService.bulkDelete({ courseId, userId });
            await courseService.delete({ _id: courseId });

            const course = await courseService.create({ ...courseObj, _id: courseId });

            await lessonService.bulkCreate(
                coursePlan.lessons.map((lesson, index) => ({
                    ...lesson,
                    courseId: course.id,
                    userId,
                    order: index,
                })),
            );
            return res.send(SystemResponse.success('Course updated successfully', course));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public list = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);

        try {
            const courses = await courseService.list(
                { userId: user.data.id },
                { sort: { createdAt: -1 } },
            );
            res.send(SystemResponse.success('Courses fetched successfully', courses));
        } catch (err) {
            logger.error(err);
            res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public get = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { params: { id } } = req;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);

        try {
            const course = (await courseService.get({ _id: id, userId: user.data.id }))?.toJSON();

            if (!course) {
                return res.send(SystemResponse.badRequestError('Course not found', 'Invalid course id'));
            }

            const lessons = await lessonService.list({ courseId: id }, { sort: { order: 1 } });
            return res.send(SystemResponse.success('Course fetched successfully', { ...course, lessons }));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public startCourseProgress = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const { params: { id } } = req;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        const prompt = cloneDeep(courseProgressSystemPrompt);

        try {
            const course = (await courseService.get({ _id: id, userId: user.data.id })).toJSON();

            if (!course) {
                return res.send(SystemResponse.notFoundError('Course not found', 'Please provide valid course id'));
            }

            const lessons = await lessonService.getLessonsPrompt(course.id);

            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                user.data.id,
            );

            prompt.ai_tutor.student_preferences = {
                ...prompt.ai_tutor.student_preferences,
                ...userPreferences,
            };

            const coursePlan = {
                course_name: course.name,
                course_description: course.description,
                course_lessons: lessons,
            };

            prompt.ai_tutor.course_plan = {
                ...prompt.ai_tutor.course_plan,
                ...coursePlan,
            };

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];
            const chatCompletion = await openAI.chatComplete(messages);
            const { content } = chatCompletion.choices[0].message;

            return res.send(SystemResponse.success('Lesson Progress', { content }));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public startCourseProgressV1 = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const { params: { id } } = req;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        const prompt = cloneDeep(courseProgressSystemPrompt);

        try {
            const course = (await courseService.get({ _id: id, userId: user.data.id }))?.toJSON();

            if (!course) {
                return res.send(SystemResponse.badRequestError('Course not found', 'invalid course id'));
            }

            const lessons = await lessonService.getLessonsPrompt(course.id);

            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                user.data.id,
                course.id,
            );

            prompt.ai_tutor.student_preferences = {
                ...prompt.ai_tutor.student_preferences,
                ...userPreferences,
            };

            const coursePlan = {
                course_name: course.name,
                course_description: course.description,
                course_lessons: lessons,
            };

            prompt.ai_tutor.course_plan = {
                ...prompt.ai_tutor.course_plan,
                ...coursePlan,
            };

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];
            const stream = await openAI.chatCompleteStream(messages);

            res.setHeader('Content-Type', 'text/event-stream');

            const readable = Readable.from(stream);

            readable.on('data', (chunk) => {
                res.write(chunk);
                res.flush();
            });

            readable.on('error', (err) => {
                logger.error(err);
                throw err;
            });

            readable.on('end', () => {
                res.end();
            });
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public patch = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const moduleService = services.get(Services.COURSE_SERVICE);
        try {
            const { status } = req.body;
            const { id } = req.params;
            const userId = user.data.id;

            const result = await moduleService.patch({ _id: id, userId }, { status });
            logger.info({ messgae: 'Course status changed', data: [], option: [] });
            return res.send(SystemResponse.success('Course status updated successfully', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError('Failed', err));
        }
    };

    public postQuery = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const { params: { id } } = req;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        const prompt = cloneDeep(courseQuerySystemPrompt);

        try {
            const course = (await courseService.get({ _id: id, userId: user.data.id }))?.toJSON();

            if (!course) {
                return res.send(SystemResponse.badRequestError('Course not found', 'invalid course id'));
            }

            const lessons = await lessonService.getLessonsPrompt(course.id);

            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                user.data.id,
            );

            prompt.ai_tutor.student_preferences = {
                ...prompt.ai_tutor.student_preferences,
                ...userPreferences,
            };

            const coursePlan = {
                course_name: course.name,
                course_description: course.description,
                course_lessons: lessons,
            };

            prompt.ai_tutor.course_plan = {
                ...prompt.ai_tutor.course_plan,
                ...coursePlan,
            };

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];

            const chatCompletion = await openAI.chatComplete(messages);
            const { content } = chatCompletion.choices[0].message;

            return res.send(SystemResponse.success('Lesson Progress', { content }));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public postQueryV1 = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { body: { intent } } = req;
        const { params: { id } } = req;
        const courseService: CourseService = services.get(Services.COURSE_SERVICE);
        const lessonService: LessonService = services.get(Services.LESSON_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);

        const prompt = cloneDeep(courseQuerySystemPrompt);

        try {
            const course = (await courseService.get({ _id: id, userId: user.data.id }))?.toJSON();

            if (!course) {
                return res.send(SystemResponse.badRequestError('Course not found', 'invalid course id'));
            }

            const lessons = await lessonService.getLessonsPrompt(course.id);

            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                user.data.id,
                course.id,
            );

            prompt.ai_tutor.student_preferences = {
                ...prompt.ai_tutor.student_preferences,
                ...userPreferences,
            };

            const coursePlan = {
                course_name: course.name,
                course_description: course.description,
                course_lessons: lessons,
            };

            prompt.ai_tutor.course_plan = {
                ...prompt.ai_tutor.course_plan,
                ...coursePlan,
            };

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
                {
                    role: 'user',
                    content: intent,
                },
            ];

            const stream = await openAI.chatCompleteStream(messages);

            res.setHeader('Content-Type', 'text/event-stream');

            const readable = Readable.from(stream);

            readable.on('data', (chunk) => {
                res.write(chunk);
                res.flush();
            });

            readable.on('error', (err) => {
                logger.error(err);
                throw err;
            });

            readable.on('end', () => {
                res.end();
            });
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };
}

export default new CourseController();
