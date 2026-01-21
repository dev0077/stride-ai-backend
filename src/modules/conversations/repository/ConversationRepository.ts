import * as mongoose from 'mongoose';
import { Nullable } from '../../../libs/nullable';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryCreate, IQueryGet, IQueryList,
} from '../entities';
import IChatHistoryDocument from './IConversationDocument';
import { chatHistoryModel } from './ConversationModel';

class ChatHistoryRepository extends BaseRepository<IChatHistoryDocument,
  mongoose.Model<IChatHistoryDocument>> {
    constructor() {
        super(chatHistoryModel);
    }

    public async list(query, projection, options?: IQueryList): Promise<IChatHistoryDocument[]> {
        return super.list(query, projection, options);
    }

    public async create(options: IQueryCreate): Promise<IChatHistoryDocument> {
        return super.create(options);
    }

    public async insertMany(documents: []): Promise<IChatHistoryDocument> {
        return super.insertMany(documents);
    }

    public async get(query: IQueryGet, projection?): Promise<Nullable<IChatHistoryDocument>> {
        return super.findOne(query, projection);
    }

    public async count(query): Promise<number> {
        return super.count(query);
    }

    public async findOne(query): Promise<IChatHistoryDocument> {
        return super.findOne(query);
    }

    public async aggregate(aggPipe): Promise<IChatHistoryDocument> {
        return super.aggregate(aggPipe);
    }
}
export default ChatHistoryRepository;
