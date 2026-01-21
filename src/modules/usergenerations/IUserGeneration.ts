import IEntity from '../../libs/entities/IEntity';

interface image extends IEntity {
  avatar_image: string,
  reference_image: string,
}

interface voice extends IEntity {
  recorded_voice: string,
  cloned_voice_id: string,
  ai_cloned_voice: string,
  name: string,
}

interface IUserGeneration extends IEntity {
  _id?: string,
  user_id: string,
  type: string,
  image: image,
  voice: voice,
}

export default IUserGeneration;
