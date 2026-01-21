import { isValidObjectId } from '../../libs/MongoUtils';

export default Object.freeze({
    create: {
        userId: {
            custom: {
                options: (id: string) => isValidObjectId(id),
            },
            errorMessage: 'Bad ID format',
            in: ['body'],
        },
    },
});
