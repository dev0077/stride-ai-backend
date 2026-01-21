import * as mongoose from 'mongoose';
import { Nullable } from '../../../libs/nullable';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryCreate,
    IQueryGet,
} from '../entities';
import IUserPreferenceModel from './IUserPreferenceModel';
import { userPreferenceModel } from './UserPreferenceModel';

class UserRepository extends BaseRepository<IUserPreferenceModel,
    mongoose.Model<IUserPreferenceModel>> {
    constructor() {
        super(userPreferenceModel);
    }

    public async create(options: IQueryCreate): Promise<IUserPreferenceModel> {
        return super.create(options);
    }

    public async get(query: IQueryGet): Promise<Nullable<IUserPreferenceModel>> {
        return super.findOne(query);
    }

    public async list(
        query: any,
        projection?,
        options?,
    ): Promise<IUserPreferenceModel[]> {
        return super.list(query, projection, options);
    }

    public async update(options, itemsToUpdate: any): Promise<IUserPreferenceModel> {
        return super.updateByField(options, itemsToUpdate);
    }
}
export default UserRepository;
