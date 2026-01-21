import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface IUserModel extends IBaseDocument {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  image: {
    avatar: string,
  };
  voice: {
    cloned_voice_id: string,
    name: string,
    sample: string,
  };
}

export default IUserModel;
