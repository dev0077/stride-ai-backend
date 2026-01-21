import IEntity from '../../libs/entities/IEntity';

interface IUserPreference extends IEntity {
  userId: string;
  preferences: [{
    category: string,
    value: [string],
  }]
}

export default IUserPreference;
