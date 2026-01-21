import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class UserJournalSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            user_id: {
                type: String,
            },
            journal: {
                type: String,
            },
            user_day: {
                type: String,
            },
            user_emotion: {
                type: String,
            },
            conversation_id: {
                type: String,
            },
        };
        super(baseSchema, options);
    }
}
