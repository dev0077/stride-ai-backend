import IEntity from '../../libs/entities/IEntity';

interface IUserJournal extends IEntity {
  user_id: string,
  weekly_highlights: string,
  key_insights: string,
  emotions_summary: string,
  week: string,
}

export default IUserJournal;
