import * as mongoose from 'mongoose';
import { Nullable } from '../../../libs/nullable';
import BaseRepository from '../../../libs/BaseRepo/BaseRepository';
import {
    IQueryCreate, IQueryDelete, IQueryGet, IQueryList, IQueryUpdate,
} from '../../user/entities';

import IJournalWeeklyReportModel from './IJournalWeeklyReportModel';
import { journalWeeklyReportModel } from './JournalWeeklyReportModel';

class JournalWeeklyReportRepository extends BaseRepository<IJournalWeeklyReportModel,
    mongoose.Model<IJournalWeeklyReportModel>> {
    constructor() {
        super(journalWeeklyReportModel);
    }

    public async list(options: IQueryList, projection?): Promise<IJournalWeeklyReportModel[]> {
        return super.list(options, projection);
    }

    public async create(options: IQueryCreate): Promise<IJournalWeeklyReportModel> {
        return super.create(options);
    }

    public async get(query: IQueryGet, projection?): Promise<Nullable<IJournalWeeklyReportModel>> {
        return super.findOne(query, projection);
    }

    public async count(query): Promise<number> {
        return super.count(query);
    }

    public async findOne(query): Promise<IJournalWeeklyReportModel> {
        return super.findOne(query);
    }

    public async update(options, itemsToUpdate: IQueryUpdate): Promise<IJournalWeeklyReportModel> {
        return super.update(options, itemsToUpdate);
    }

    public async delete(query: IQueryDelete): Promise<mongoose.UpdateQuery<IJournalWeeklyReportModel>> {
        return super.delete(query);
    }
}
export default JournalWeeklyReportRepository;
