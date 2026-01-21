import IComprehensive from './IComprehensive';
import { USER_PREFERENCES } from '../../config/constants';
import ComprehensiveRepository from './repository/ComprehensiveRepository';

class ComprehensiveService {
    private comprehensiveRepository: ComprehensiveRepository;

    public constructor() {
        this.comprehensiveRepository = new ComprehensiveRepository();
    }

    public async list(limit: number, skip: number, projection?): Promise<IComprehensive[]> {
        return this.comprehensiveRepository.list({ limit, skip }, projection);
    }

    public async getDepthLevel(): Promise<IComprehensive> {
        return this.comprehensiveRepository.findOne({ name: USER_PREFERENCES.DEPTH });
    }
}

export default ComprehensiveService;
