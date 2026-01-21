import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IUserPreferenceModel extends IBaseDocument {
  id: string;
  userId: string;
  type: string;
  conversationId: string;
  preferences: [{
    category: string,
    value: [string],
  }];
}

export default IUserPreferenceModel;
