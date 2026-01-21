import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IUserJournalModel extends IBaseDocument {
  user_id: string,
  journal: string,
  user_day: string,
  user_emotion: string,
  conversation_id: string,
}

export default IUserJournalModel;
