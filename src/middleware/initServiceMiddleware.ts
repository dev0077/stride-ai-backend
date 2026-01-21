import InitService from '../services/initService';

const initServiceMiddleware = (service: string[]) => (req, res, next) => {
    res.services = new InitService(res, service);
    next();
};

export default initServiceMiddleware;
