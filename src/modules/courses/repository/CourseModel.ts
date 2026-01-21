/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import CourseSchema from './CourseSchema';
import ICourseDocument from './ICourseDocument';

export const courseSchema = new CourseSchema({
    collection: 'Courses',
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

courseSchema.index({ userId: 1, createdAt: 1 });

export const courseModel: mongoose.Model<ICourseDocument> = mongoose.model<ICourseDocument>(
    'Course',
    courseSchema,
);
