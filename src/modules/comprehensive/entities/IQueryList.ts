import IQueryBaseList from './IQueryBaseList';

interface IQueryList extends IQueryBaseList {
  limit?: number;
  skip?: number;
  name?: string;
  values?: [{
    name: string,
    description: string,
  }];
  description?: string;
  isMultiSelect?: boolean;
}

export default IQueryList;
