/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IConstantsModel from './IConstantsModel';
import ConstantSchema from './ConstantSchema';

export const constantSchema = new ConstantSchema({
    collection: 'Constants',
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
 * @typedef Constants
 */

export const constantsModel: mongoose.Model<IConstantsModel> = mongoose.model<IConstantsModel>(
    'Constants',
    constantSchema,
);