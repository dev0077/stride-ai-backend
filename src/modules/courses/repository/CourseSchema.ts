import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class LessonPlanSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            name: {
                type: String,
            },
            description: {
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
        };
        super(baseSchema, options);
    }
}
