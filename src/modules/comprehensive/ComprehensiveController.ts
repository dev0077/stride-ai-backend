import { Services } from '../../services/constants';
import { SystemResponse } from '../../libs/response-handler';
import IComprehensive from './IComprehensive';

class ComprehensiveController {
    private static instance;

    public static getInstance() {
        if (!ComprehensiveController.instance) {
            ComprehensiveController.instance = new ComprehensiveController();
        }

        return ComprehensiveController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public list = async (req, res, next): Promise<IComprehensive[]> => {
        const { locals: { logger }, services } = res;
        const moduleService = services.get(Services.COMPREHENSIVE_SERVICE);
        try {
            const { limit, skip } = req.query;

            // for Comprehensive service - fetch
            const result = await moduleService.list(limit, skip);
            if (!result.length) {
                logger.debug({ message: 'Data not found', option: [], data: [] });

                return next(SystemResponse.badRequestError('Data not found', ''));
            }
            logger.info({ message: 'List of Comprehensives', data: [], option: [] });
            return res.send(SystemResponse.success('List of Comprehensives ', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };
}

export default ComprehensiveController.getInstance();
