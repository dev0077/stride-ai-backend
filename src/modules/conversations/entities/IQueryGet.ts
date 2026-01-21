import IQueryBaseGet from './IQueryBaseGet';

interface IQueryGet extends IQueryBaseGet {
  id?: string;
  userId?: string;
}

export default IQueryGet;
