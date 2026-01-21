import IEntity from '../../libs/entities/IEntity';

interface IUser extends IEntity {
  _id?: string;
  first_name: string;
  last_name: string;
  email: string;
  image: {
    avatar: string,
  };
  voice: {
    cloned_voice_id: string,
    name: string,
    sample: string,
  };
}

export default IUser;
