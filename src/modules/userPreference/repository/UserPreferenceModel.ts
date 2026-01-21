/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import IUserPreferenceModel from './IUserPreferenceModel';
import UserPreferenceSchema from './UserPreferenceSchema';

export const userPreferenceSchema = new UserPreferenceSchema({
    collection: 'UserPreferences',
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
 * @typedef UserPreference
 */

export const userPreferenceModel:
    mongoose.Model<IUserPreferenceModel> = mongoose.model<IUserPreferenceModel>(
        'UserPreference',
        userPreferenceSchema,
    );
