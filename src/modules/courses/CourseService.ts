import * as mongoose from 'mongoose';
import ICourseDocument from './repository/ICourseDocument';
import CourseRepository from './repository/CourseRepository';

class CourseService {
    private courseRepository: CourseRepository;

    public constructor() {
        this.courseRepository = new CourseRepository();
    }

    public async list(
        query: any,
        options?,
        projection?,
    ): Promise<ICourseDocument[]> {
        return this.courseRepository.list(
            query,
            options,
            projection,
        );
    }

    public async create(document): Promise<ICourseDocument> {
        return this.courseRepository.create(document);
    }

    public async get(query): Promise<ICourseDocument> {
        return this.courseRepository.findOne(query);
    }

    public async patch(option, query): Promise<ICourseDocument> {
        return this.courseRepository.updateByField(option, query);
    }

    public async delete(query): Promise<mongoose.UpdateQuery<ICourseDocument>> {
        return this.courseRepository.delete(query);
    }

    // public async update(id: string, query): Promise<ICourseDocument> {
    //     return this.courseRepository.update({ id }, query);
    // }
}

export default CourseService;
