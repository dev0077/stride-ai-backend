/* eslint-disable max-len */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';
import JournalWeeklyReportService from './JournalWeeklyReportService';
import * as journalPrompt from '../../libs/prompts/journal-creation-prompt';
import { Constants } from '../../Constants';
import UserJournalService from '../userJournals/UserJournalService';

class JournalWeeklyReportController {
    private static instance;

    public static getInstance() {
        if (!JournalWeeklyReportController.instance) {
            JournalWeeklyReportController.instance = new JournalWeeklyReportController();
        }

        return JournalWeeklyReportController.instance;
    }

    public create = async (req, res, next) => {
        try {
            const { locals: { logger }, services } = res;
            const {
                userId,
            } = req.params;
            let query: any = { user_id: userId };
            const today: any = new Date();
            const startOfCurrentWeek = new Date(today);
            const targetDay: any = new Date(today.getFullYear(), 0, 1);
            startOfCurrentWeek.setDate(today.getDate() - today.getDay());
            const startOfPreviousWeek = new Date(startOfCurrentWeek);
            startOfPreviousWeek.setDate(startOfCurrentWeek.getDate() - 7);
            const daysDiff = Math.ceil((today - targetDay) / (24 * 60 * 60 * 1000));
            const weekNumber = `${today.getFullYear()}${Math.ceil(daysDiff / 7)}`;
            const emotionsSummaryData: any = [];
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            query = {
                ...query,
                createdAt: {
                    $gte: startOfPreviousWeek,
                    $lte: startOfCurrentWeek,
                },
                journal: { $ne: null },
            };
            const userJournalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
            const journalWeeklyReportService: JournalWeeklyReportService = services.get(Services.JOURNAL_WEEKLY_REPORT_SERVICE);
            const reportData = await journalWeeklyReportService.list({ week: weekNumber, user_id: userId });
            if (reportData.length) {
                return res.send(SystemResponse.success('getting response successfully.', {
                    weeklyHighlights: reportData[0].weekly_highlights,
                    keyInsights: reportData[0].key_insights,
                    emotionsSummary: reportData[0].emotions_summary,
                }));
            }
            const weeklyHighlightsPrompt = journalPrompt.default.journalWeeklyHighlightsPrompt;
            const keyInsightsPrompt = journalPrompt.default.journalKeyInsightsPrompt;
            let emotionsSummaryPrompt = journalPrompt.default.journalEmotionsSummaryPrompt;
            const userJournalList = await userJournalService.list(query);
            if (!userJournalList.length) {
                return res.send(SystemResponse.success('getting response is not generated successfully.', {
                    weeklyHighlights: 'No Previous Week Data',
                    keyInsights: 'No Previous Week Data',
                    emotionsSummary: 'No data for last week, let us know how you feel everyday for us to provide you a overall summary',
                }));
            }
            const weeklyHighlightsMessages: any = [{
                role: Constants.SYSTEM,
                content: JSON.stringify(weeklyHighlightsPrompt, null, 0),
            }];
            const keyInsightsMessages: any = [{
                role: Constants.SYSTEM,
                content: JSON.stringify(keyInsightsPrompt, null, 0),
            }];
            // eslint-disable-next-line array-callback-return
            userJournalList.map((journalData: any) => {
                const weekDay = new Date(journalData.createdAt).getDay();
                emotionsSummaryData.push({
                    user_day: journalData.user_day,
                    user_emotion: journalData.user_emotion,
                    day_of_week: days[weekDay],
                    createdAt: journalData.createdAt,
                });
                const journalEntries = journalData?.journal?.split('**Reflection:**');
                if (journalEntries && journalEntries.length) {
                    weeklyHighlightsMessages.push({ role: Constants.USER, content: journalEntries[0]?.trim() || '' });
                    keyInsightsMessages.push({ role: Constants.USER, content: `**Reflection:**\n\n${journalEntries[1]?.trim() || ''}` });
                }
            });
            emotionsSummaryPrompt = emotionsSummaryPrompt.replace(/\$emotionsSummaryData/g, emotionsSummaryData);
            const emotionsSummaryMessage = [
                {
                    role: Constants.SYSTEM,
                    content: emotionsSummaryPrompt,
                }, {
                    role: Constants.USER,
                    content: '',
                }];
            const promises = [
                journalWeeklyReportService.getWeeklyReports(weeklyHighlightsMessages, services),
                journalWeeklyReportService.getWeeklyReports(keyInsightsMessages, services),
                journalWeeklyReportService.getWeeklyReports(emotionsSummaryMessage, services),
            ];

            // Execute promises in parallel using Promise.all
            const [weeklyHighlights, keyInsights, emotionSummary] = await Promise.all(promises);

            await journalWeeklyReportService.create({
                user_id: userId,
                weekly_highlights: weeklyHighlights.choices[0].message.content,
                key_insights: keyInsights.choices[0].message.content,
                emotions_summary: emotionSummary.choices[0].message.content,
                week: weekNumber,
            });
            return res.send(SystemResponse.success('getting response successfully.', {
                weeklyHighlights: weeklyHighlights.choices[0].message.content,
                keyInsights: keyInsights.choices[0].message.content,
                emotionsSummary: emotionSummary.choices[0].message.content,
            }));
        } catch (error) {
            next(error);
        }
    };
}

export default JournalWeeklyReportController.getInstance();
