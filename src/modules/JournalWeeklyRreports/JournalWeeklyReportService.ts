import * as mongoose from 'mongoose';
import e from 'cors';
import IJournalWeeklyReport from './IJournalWeeklyReport';
import JournalWeeklyReportRepository from './repository/JournalWeeklyReportRepository';
import { Services } from '../../services/constants';
import { OpenAiService } from '../../services';
import BaseService from '../../services/BaseService';
import { SystemResponse } from '../../libs/response-handler';

class JournalWeeklyReportService extends BaseService {
    private journalWeeklyReportRepository: JournalWeeklyReportRepository;

    constructor(res) {
        super(res, Services.JOURNAL_WEEKLY_REPORT_SERVICE);
        this.journalWeeklyReportRepository = new JournalWeeklyReportRepository();
    }

    public async list(query?: {}, projection?): Promise<IJournalWeeklyReport[]> {
        return this.journalWeeklyReportRepository.list(query, projection);
    }

    public async create(query): Promise<IJournalWeeklyReport> {
        return this.journalWeeklyReportRepository.create(query);
    }

    public async get(query, projection?): Promise<IJournalWeeklyReport> {
        return this.journalWeeklyReportRepository.get(query, projection);
    }

    public async count(query): Promise<Number> {
        return this.journalWeeklyReportRepository.count(query);
    }

    public async getByEmail(query): Promise<IJournalWeeklyReport[]> {
        const { email } = query;
        return this.journalWeeklyReportRepository.list({ email });
    }

    public async update(option: string, query): Promise<IJournalWeeklyReport> {
        return this.journalWeeklyReportRepository.update(option, query);
    }

    public async updateByField(options, itemsToUpdate: any): Promise<IJournalWeeklyReport> {
        return this.journalWeeklyReportRepository.updateByField(options, itemsToUpdate);
    }

    public async delete(query): Promise<mongoose.UpdateQuery<IJournalWeeklyReport>> {
        const { id } = query;
        return this.journalWeeklyReportRepository.delete({
            id,
        });
    }

    public async getWeeklyReports(message, services) {
        try {
            const openAI: OpenAiService = services.get(Services.OPEN_AI);
            const chatResponse = await openAI.chatComplete(message);
            return chatResponse;
        } catch (err) {
            throw (SystemResponse.internalServerError('OpenAI API Error', err.error));
        }
    }
}

export default JournalWeeklyReportService;
