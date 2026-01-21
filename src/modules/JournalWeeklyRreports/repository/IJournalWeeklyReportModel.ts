import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IJournalWeeklyReportModel extends IBaseDocument {
  user_id: string,
  weekly_highlights: string,
  key_insights: string,
  emotions_summary: string,
  week: string,
}

export default IJournalWeeklyReportModel;
