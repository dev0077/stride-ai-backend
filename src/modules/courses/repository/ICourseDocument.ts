import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface ICourseDocument extends IBaseDocument {
    id: string;
    name: string;
    description: string;
    userId: string;
}

export default ICourseDocument;
