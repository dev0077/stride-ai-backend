import * as mongoose from 'mongoose';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryList,
} from '../entities';
import IComprehensiveModel from './IComprehensiveModel';
import { comprehensiveModel } from './ComprehensiveModel';

class ComprehensiveRepository extends BaseRepository<IComprehensiveModel,
  mongoose.Model<IComprehensiveModel>> {
    constructor() {
        super(comprehensiveModel);
    }

    public async list(options: IQueryList, projection?): Promise<IComprehensiveModel[]> {
        return super.list({}, projection, options);
    }
}
export default ComprehensiveRepository;
