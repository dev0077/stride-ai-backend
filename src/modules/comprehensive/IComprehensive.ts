import IEntity from '../../libs/entities/IEntity';

interface IComprehensive extends IEntity {
  name: string;
  description: string;
  values: [{
    name: string,
    description: string,
  }];
}

export default IComprehensive;
