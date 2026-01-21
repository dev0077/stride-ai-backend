import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class LessonSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            topic: {
                type: String,
            },
            description: {
                type: String,
            },
            courseId: {
                type: String,
            },
            userId: {
                type: String,
            },
            status: {
                type: String,
                enum: ['incomplete', 'completed'],
                default: 'incomplete',
            },
            order: {
                type: Number,
            },
        };
        super(baseSchema, options);
    }
}
