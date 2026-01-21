import * as mongoose from 'mongoose';
import IUserGenerationModel from './IUserGenerationModel';
import UserGenerationSchema from './UserGenerationSchema';


export const userGenerationSchema = new UserGenerationSchema({
    collection: 'UserGeneration',
    toJSON: {
        transform: (doc, ret) => {
            const res = ret;
            res.id = res._id;
            delete res._id;
            delete res.__v;
        },
        virtuals: true,
    }
})
/**
 * @typedef User
 */

export const userGenerationModel: mongoose.Model<IUserGenerationModel> = mongoose.model<IUserGenerationModel>(
    'UserGeneration',
    userGenerationSchema,
);