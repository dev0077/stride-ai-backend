import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class ChatHistorySchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            conversationId: {
                type: String,
            },
            role: {
                type: String,
            },
            content: {
                type: String,
            },
            embeddings: {
                type: [Number],
            },
            parentMessageId: {
                type: String,
            },
            userId: {
                type: String,
            },
        };
        super(baseSchema, options);
    }
}
