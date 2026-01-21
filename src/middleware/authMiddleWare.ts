import * as jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { SystemResponse } from '../libs/response-handler';
import config from '../config/configuration';

function authMiddleWare(req: Request, res: Response, next: NextFunction) {
    const { logger } = res.locals;

    try {
        const { secret } = config;
        const token = req.header('Authorization');

        if (!token) {
            logger.debug({ message: 'Token not found' });
            throw (SystemResponse.badRequestError('Error', 'Token not found'));
        }

        const verifiedToken = jwt.verify(token.split(' ')[1], secret);

        if (!verifiedToken) {
            logger.debug({ message: 'User token not verified' });
            throw (SystemResponse.badRequestError('Error', 'User token not verified'));
        }

        res.locals.user = verifiedToken;
        logger.debug({ message: 'Valid token with user details', data: [{ verifiedToken }] });

        next();
    } catch (err) {
        logger.error({ message: err.message, error: err.stack });
        next(err);
    }
}

export default authMiddleWare;
