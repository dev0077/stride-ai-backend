import { config } from 'dotenv';
import * as constants from './constants';
import { IConfig } from './IConfig';

config();
const { version } = require('../../package.json');

const isMongooseDebug = (process.env.NODE_ENV === constants.EnvVars.DEV);
export const configurations: IConfig = Object.freeze({
    notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL,
    baseUrl: process.env.BASE_URL,
    apiPrefix: constants.API_PREFIX,
    corsOrigin: process.env.CORS_ORIGIN,
    env: process.env.NODE_ENV,
    mongo: process.env.MONGO_URL,
    mongooseDebug: isMongooseDebug,
    port: process.env.PORT,
    redisHost: process.env.REDIS_HOST,
    redisPort: parseInt(process.env.REDIS_PORT, 10),
    secret: process.env.SECRET_KEY,
    getImgSdxlUrl: process.env.GETIMG_SDXL_URL,
    getImgApiKey: 'key-3eGr6PCHPlKUlWaC1Accu8MGBN2Rpui6sq6BLosy6k8jzFuiJ1Njc9rMCEk6Hj2U88sXbigd5Re861YZWnxraYHMMplDWaXu',
    playHtApiKey: process.env.PLAYHT_API_KEY,
    playHtApiUrl: process.env.PLAYHT_API_URL,
    playHtUserId: process.env.PLAYHT_USER_ID,
    swaggerDefinition: {
        openapi: '3.0.0',
        basePath: constants.API_PREFIX,
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [{
            bearerAuth: [],
        }],
        info: {
            ...constants.ABOUT,
            version,
        },
        securityDefinitions: {
            Bearer: {
                in: constants.ABOUT.in,
                name: constants.ABOUT.name,
                type: constants.ABOUT.type,
            },
        },
    },
    swaggerUrl: constants.SWAGGER_URL,
}) as IConfig;

export default configurations;
