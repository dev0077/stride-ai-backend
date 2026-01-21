import * as mongoose from 'mongoose';
import { Nullable } from '../../../libs/nullable';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryCreate, IQueryDelete, IQueryGet, IQueryList, IQueryUpdate,
} from '../../user/entities';

import IUserGenerationModel from './IUserGenerationModel';
import { userGenerationModel } from './UserGenerationModel';


class UserGenerationRepository extends BaseRepository<IUserGenerationModel,
mongoose.Model<IUserGenerationModel>> {
  constructor() {
      super(userGenerationModel);
  }

  public async list(options: IQueryList, projection?): Promise<IUserGenerationModel[]> {
      return super.list({}, projection, options);
  }

  public async create(options: IQueryCreate): Promise<IUserGenerationModel> {
      return super.create(options);
  }

  public async get(query: IQueryGet, projection?): Promise<Nullable<IUserGenerationModel>> {
      return super.findOne(query, projection);
  }

  public async count(query): Promise<number> {
      return super.count(query);
  }

  public async findOne(query): Promise<IUserGenerationModel> {
      return super.findOne(query);
  }

  public async update(options, itemsToUpdate: IQueryUpdate): Promise<IUserGenerationModel> {
      return super.update(options, itemsToUpdate);
  }

  public async delete(query: IQueryDelete): Promise<mongoose.UpdateQuery<IUserGenerationModel>> {
      return super.delete(query);
  }
}
export default UserGenerationRepository;