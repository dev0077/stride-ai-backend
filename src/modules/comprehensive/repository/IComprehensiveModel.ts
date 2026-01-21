import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IComprehensiveModel extends IBaseDocument {
  id: string;
  name: string;
  values: [{
    name: string,
    description: string,
  }],
  description: string;
}

export default IComprehensiveModel;
