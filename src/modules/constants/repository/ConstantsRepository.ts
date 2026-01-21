import * as mongoose from 'mongoose';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';

import { IQueryGet } from '../entities';
import { Nullable } from '../../../libs/nullable';
import IConstantsModel from './IConstantsModel';
import { constantsModel} from './ConstantsModel';

class ConstantsRepository extends BaseRepository<IConstantsModel, mongoose.Model<IConstantsModel>> {

    constructor() {
        super(constantsModel);
    }

    public async get(query: IQueryGet): Promise<Nullable<IConstantsModel>> {
        return super.findOne(query);
    }
}

export default ConstantsRepository;