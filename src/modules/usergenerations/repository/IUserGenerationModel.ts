import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface image extends IBaseDocument {
  avatar_image: string,
  reference_image: string,
}

interface voice extends IBaseDocument {
  recorded_voice: string,
  cloned_voice_id: string,
  ai_cloned_voice: string,
  name: string,
}

interface IUserGenerationModel extends IBaseDocument {
  id: string;
  user_id: string,
  type: string,
  image: image,
  voice: voice,
}

export default IUserGenerationModel;
