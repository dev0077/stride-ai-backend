/* eslint-disable no-underscore-dangle */
import * as mongoose from 'mongoose';
import LessonSchema from './LessonSchema';
import ILessonDocument from './ILessonDocument';

export const lessonSchema = new LessonSchema({
    collection: 'Lessons',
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

// create index on cousreId and order
lessonSchema.index({ courseId: 1, order: 1 });

export const lessonModel: mongoose.Model<ILessonDocument> = mongoose.model<ILessonDocument>(
    'Lesson',
    lessonSchema,
);
