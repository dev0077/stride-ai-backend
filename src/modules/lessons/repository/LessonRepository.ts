import * as mongoose from 'mongoose';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import { lessonModel } from './LessonModel';
import ILessonDocument from './ILessonDocument';

class LessonRepository extends BaseRepository<ILessonDocument, mongoose.Model<ILessonDocument>> {
    constructor() {
        super(lessonModel);
    }

    public async list(query, options?, projection?): Promise<ILessonDocument[]> {
        return super.list(query, projection, options);
    }

    public async bulkCreate(documents): Promise<any> {
        const documentsToInsert = documents.map((document) => ({
            ...document,
            _id: BaseRepository.generateObjectId(),
        }));
        return super.insertMany(documentsToInsert);
    }

    public async bulkDelete(query): Promise<any> {
        return super.deleteMany(query);
    }

    public async update(options, itemsToUpdate): Promise<ILessonDocument> {
        return super.updateByField(options, itemsToUpdate);
    }
}

export default LessonRepository;
