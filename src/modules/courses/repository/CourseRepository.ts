import * as mongoose from 'mongoose';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import { courseModel } from './CourseModel';
import ICourseDocument from './ICourseDocument';

class CourseRepository extends BaseRepository<ICourseDocument, mongoose.Model<ICourseDocument>> {
    constructor() {
        super(courseModel);
    }

    public async list(query, options, projection?): Promise<ICourseDocument[]> {
        return super.list(query, projection, options);
    }

    public async update(options, itemsToUpdate): Promise<ICourseDocument> {
        return super.updateByField(options, itemsToUpdate);
    }

    public async delete(query): Promise<mongoose.UpdateQuery<ICourseDocument>> {
        return super.delete(query);
    }
}

export default CourseRepository;
