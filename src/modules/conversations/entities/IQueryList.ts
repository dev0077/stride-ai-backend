import IQueryBaseList from './IQueryBaseList';

interface IQueryList extends IQueryBaseList {
  limit?: number;
  skip?: number;
  intent?: string;
  answer?: string;
  userId?: string;
  parentConversationId?: string;
}

export default IQueryList;
