import * as mongoose from 'mongoose';
import { Nullable } from '../../../libs/nullable';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryCreate, IQueryDelete, IQueryGet, IQueryList, IQueryUpdate,
} from '../../user/entities';

import IUserJournalModel from './IUserJournalModel';
import { userJournalModel } from './UserJournalModel';

class UserJournalRepository extends BaseRepository<IUserJournalModel,
    mongoose.Model<IUserJournalModel>> {
    constructor() {
        super(userJournalModel);
    }

    public async list(options: IQueryList, projection?): Promise<IUserJournalModel[]> {
        return super.list(options, projection);
    }

    public async create(options: IQueryCreate): Promise<IUserJournalModel> {
        return super.create(options);
    }

    public async get(query: IQueryGet, projection?): Promise<Nullable<IUserJournalModel>> {
        return super.findOne(query, projection);
    }

    public async count(query): Promise<number> {
        return super.count(query);
    }

    public async findOne(query): Promise<IUserJournalModel> {
        return super.findOne(query);
    }

    public async update(options, itemsToUpdate: IQueryUpdate): Promise<IUserJournalModel> {
        return super.update(options, itemsToUpdate);
    }

    public async delete(query: IQueryDelete): Promise<mongoose.UpdateQuery<IUserJournalModel>> {
        return super.delete(query);
    }
}
export default UserJournalRepository;
