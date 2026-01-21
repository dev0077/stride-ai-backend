import IConstants from './IConstants';
import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';
import ConstantService from './ConstantService';

class ConstantsController {
    private static instance;

    public static getInstance() {
        if (!ConstantsController.instance) {
            ConstantsController.instance = new ConstantsController();
        }

        return ConstantsController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public list = async (req, res, next): Promise<IConstants> => {
        const { locals: { logger }, services } = res;
        const constantService: ConstantService = services.get(Services.CONSTANTS_SERVICE);
        try {
            const type  = req.params.type;

            logger.info({message: 'constants type ' + type})
            const query = {type: type}

            const result = (
                await constantService.get(query)
            )?.toJSON();

            if(!result) {
                logger.info({ messgae: 'Constants does not Exists', data: [], option: [] });
                return res.send(SystemResponse.badRequestError('Error', 'Constants does not Exists'));
            }

            logger.info({ message: 'Constants', data: [], option: [] });
            return res.send(SystemResponse.success('Constants', result));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            return res.send(SystemResponse.internalServerError);
        }
    };
}

export default ConstantsController.getInstance();