import LessonRepository from './repository/LessonRepository';
import ILessonDocument from './repository/ILessonDocument';

class LessonService {
    private lessonRepository: LessonRepository;

    public constructor() {
        this.lessonRepository = new LessonRepository();
    }

    public async list(query, options?, projections?): Promise<ILessonDocument[]> {
        return this.lessonRepository.list(query, options, projections);
    }

    public async create(document): Promise<ILessonDocument> {
        return this.lessonRepository.create(document);
    }

    public async bulkCreate(documents): Promise<ILessonDocument[]> {
        return this.lessonRepository.bulkCreate(documents);
    }

    public async bulkDelete(query): Promise<any> {
        return this.lessonRepository.bulkDelete(query);
    }

    public async get(query): Promise<ILessonDocument> {
        const { id } = query;
        return this.lessonRepository.findOne({ id });
    }

    public async getLessonsPrompt(courseId): Promise<any> {
        const lessons = await this.lessonRepository.list({ courseId }, { sort: { order: 1 } });
        return lessons.reduce((acc, lesson) => {
            const {
                topic,
                order,
                description,
                status,
            } = lesson;
            return {
                ...acc,
                [`lesson_${order + 1}`]: {
                    topic,
                    description,
                    status,
                },
            };
        }, {});
    }

    public async patch(option, query): Promise<ILessonDocument> {
        return this.lessonRepository.update(option, query);
    }
}

export default LessonService;
