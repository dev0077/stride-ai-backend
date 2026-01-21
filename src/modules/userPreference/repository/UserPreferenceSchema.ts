import { Schema } from 'mongoose';
import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class UserPreferenceSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            preferences: [{
                category: String,
                value: [String],
            }],
            userId: {
                type: Schema.Types.ObjectId,
                ref: 'Users',
            },
            type: {
                type: String,
                enum: ['GLOBAL', 'COURSE', 'CONVERSATIONS'],
            },
            courseId: {
                type: Schema.Types.ObjectId,
                ref: 'Courses',
            },
            conversationId: {
                type: Schema.Types.ObjectId,
                ref: 'Conversations',
            },
        };
        super(baseSchema, options);
    }
}
