/* eslint-disable no-param-reassign */
import { SystemResponse } from '../../response-handler';
import { levels } from '../constants/constants';

const enableDebugger = (app, logInstance) => {
    app.use('/debug', (req, res) => {
        if (logInstance.level === levels.INFO) {
            logInstance.level = levels.DEBUG;
        } else {
            logInstance.level = levels.INFO;
        }
        return res.send(
            SystemResponse.success('Debugger', {
                Debug: logInstance.level === levels.DEBUG,
            }),
        );
    });
};

export default enableDebugger;
