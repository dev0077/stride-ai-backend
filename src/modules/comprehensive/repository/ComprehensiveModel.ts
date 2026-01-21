/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IComprehensiveModel from './IComprehensiveModel';
import ComprehensiveSchema from './ComprehensiveSchema';

export const comprehensiveSchema = new ComprehensiveSchema({
    collection: 'Comprehensives',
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
 * @typedef Comprehensive
 */

export const comprehensiveModel:
mongoose.Model<IComprehensiveModel> = mongoose.model<IComprehensiveModel>(
    'Comprehensive',
    comprehensiveSchema,
);
