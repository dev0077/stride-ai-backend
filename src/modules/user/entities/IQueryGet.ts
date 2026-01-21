import IQueryBaseGet from './IQueryBaseGet';

interface IQueryGet extends IQueryBaseGet {
  id?: string;
  email?: string;
}

export default IQueryGet;
