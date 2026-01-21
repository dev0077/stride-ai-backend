import IBaseDocument from '../../../libs/BaseRepo/IBaseDocument';

interface ILessonModel extends IBaseDocument {
    id: string;
    topic: string;
    description: string;
    userId: string;
    courseId: string;
    order: number;
    status: string;
}

export default ILessonModel;
