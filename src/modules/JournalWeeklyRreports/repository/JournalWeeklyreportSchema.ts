import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class JournalWeeklyReportSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            user_id: {
                type: String,
            },
            weekly_highlights: {
                type: String,
            },
            key_insights: {
                type: String,
            },
            emotions_summary: {
                type: String,
            },
            week: {
                type: String,
            },
        };
        super(baseSchema, options);
    }
}
