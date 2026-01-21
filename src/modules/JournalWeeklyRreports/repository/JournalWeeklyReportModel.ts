/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IJournalWeeklyReportModel from './IJournalWeeklyReportModel';
import JournalWeeklyReportSchema from './JournalWeeklyreportSchema';

export const journalWeeklyReportSchema = new JournalWeeklyReportSchema({
    collection: 'JournalWeeklyReports',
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

export const journalWeeklyReportModel:
mongoose.Model<IJournalWeeklyReportModel> = mongoose.model<IJournalWeeklyReportModel>(
    'JournalWeeklyReports',
    journalWeeklyReportSchema,
);
