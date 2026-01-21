import IEntity from '../../libs/entities/IEntity';

interface IUserJournal extends IEntity {
  user_id: string,
  journal: string,
  user_day: string,
  user_emotion: string,
  conversation_id: string,
}

export default IUserJournal;
