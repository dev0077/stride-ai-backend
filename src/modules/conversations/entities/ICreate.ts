import IQueryBaseCreate from './IQueryBaseCreate';

interface ICreate extends IQueryBaseCreate {
  id: string;
  parentConversationId: string;
  intent: string;
  answer: string;
  answerEmbeddings: [Number];
  lessonId: String;
  courseId: String;
  userId: String;
}

export default ICreate;
