/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IUserJournalModel from './IUserJournalModel';
import UserJournalSchema from './UserJournalSchema';

export const userJournalSchema = new UserJournalSchema({
    collection: 'UserJournal',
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
 * @typedef User
 */

export const userJournalModel:
mongoose.Model<IUserJournalModel> = mongoose.model<IUserJournalModel>(
    'UserJournal',
    userJournalSchema,
);
