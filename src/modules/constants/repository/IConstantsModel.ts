import { Schema } from 'mongoose';
import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IConstantsModel extends IBaseDocument {
  id: string,
  type: string,
  data: []
}

export default IConstantsModel;