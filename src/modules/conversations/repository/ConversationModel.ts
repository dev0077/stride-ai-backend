/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IChatHistoryDocument from './IConversationDocument';
import ChatHistorySchema from './ConversationSchema';

export const chatHistorySchema = new ChatHistorySchema({
    collection: 'Conversations',
    toJSON: {
        transform: (doc, ret) => {
            const res = ret;
            res.id = res._id;
            delete res._id;
            delete res.__v;
        },
        virtuals: true,
    },
});

/**
 * @typedef ChatHistory
 */

// eslint-disable-next-line max-len
export const chatHistoryModel: mongoose.Model<IChatHistoryDocument> = mongoose.model<IChatHistoryDocument>(
    'Conversations',
    chatHistorySchema,
);
