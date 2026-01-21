import * as services from '.';
import UserService from '../modules/user/UserService';
import ConstantService from '../modules/constants/ConstantService';
import UserGenerationService from '../modules/usergenerations/UserGenerationService';
import UserJournalService from '../modules/userJournals/UserJournalService';
import CourseService from '../modules/courses/CourseService';
import LessonService from '../modules/lessons/LessonService';
import ComprehensiveService from '../modules/comprehensive/ComprehensiveService';
import UserPreferenceService from '../modules/userPreference/UserPreferenceService';
import ChatHistoryService from '../modules/conversations/ConversationService';
import JournalWeeklyReportService from '../modules/JournalWeeklyRreports/JournalWeeklyReportService';

const allServices = {
    ...services,
    UserService,
    UserGenerationService,
    CourseService,
    LessonService,
    ComprehensiveService,
    UserPreferenceService,
    ChatHistoryService,
    ConstantService,
    UserJournalService,
    JournalWeeklyReportService,
};

class InitService {
    protected serviceCollection = {};

    constructor(res, config: string[]) {
        config.forEach((item) => {
            this.serviceCollection[item] = new allServices[item](res, item);
        });
    }

    // eslint-disable-next-line class-methods-use-this
    public get = (key) => this.serviceCollection[key];
}

export default InitService;
