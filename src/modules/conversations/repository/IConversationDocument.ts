import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IChatHistoryDocument extends IBaseDocument {
  id: string;
  parentConversationId: string;
  intent: string;
  answer: string;
  answerEmbeddings: [Number];
  userId: String;
}

export default IChatHistoryDocument;
