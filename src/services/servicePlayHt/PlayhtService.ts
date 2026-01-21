import * as PlayHT from 'playht';
import axios from 'axios';
import * as FormData from 'form-data';
import * as fs from 'fs';
import * as fse from 'fs-extra';
import * as path from 'path';
import BaseService from '../BaseService';
import configurations from '../../config/configuration';
import { SystemResponse } from '../../libs/response-handler';

class PlayhtService extends BaseService {
    private apiKey: string;

    private userId: string;

    private defaultVoiceId: string;

    private playHtUrl: string;

    constructor(res, serviceName) {
        super(res, serviceName);
        this.apiKey = configurations.playHtApiKey;
        this.userId = configurations.playHtUserId;
        this.playHtUrl = configurations.playHtApiUrl;
        PlayHT.init({
            apiKey: this.apiKey,
            userId: this.userId,
            defaultVoiceEngine: 'PlayHT2.0',

        });
    }

    public async voiceCloning(userId, filename) {
        try {
            const url = this.playHtUrl;
            const formData = new FormData();
            formData.append('voice_name', 'dolly');
            formData.append('sample_file', fs.createReadStream(path.join(__dirname, '../../../../public/audio-files/', `${userId}/${filename}`)));

            const clonedVoice: any = await axios.post(url, formData, {
                headers: {
                    accept: 'application/json',
                    'content-type': 'multipart/form-data',
                    AUTHORIZATION: this.apiKey,
                    'X-USER-ID': this.userId,
                },
            });

            return clonedVoice;
        } catch (error) {
            this.logger.error(error);
            return { error: error.response.data.error_message };
        }
    }

    public async generateVoice(cloneId, textMsg) {
        try {
            const generated = await PlayHT.generate(textMsg, {
                voiceEngine: 'PlayHT2.0',
                voiceId: cloneId,
                outputFormat: 'mp3',
            });
            const { audioUrl } = generated;
            return audioUrl;
        } catch (error) {
            this.logger.error(error.message);
            throw (SystemResponse.internalServerError('Something went wrong with playHt service.', error.message));
        }
    }

    public async textToSpeechStreaming(cloneId, textMsg, userId) {
        try {
            const stream = await PlayHT.stream(textMsg, {
                voiceEngine: 'PlayHT2.0',
                voiceId: cloneId,
            });

            const targetFolderPath = path.join(__dirname, '../../../../public/audio-files/', userId);
            await fse.remove(targetFolderPath);
            const audioFileName = `aivoice-${new Date().getMilliseconds()}.mp3`;
            const targetFilePath = path.join(targetFolderPath, audioFileName);

            await fse.ensureDir(targetFolderPath);

            const fileStream = fse.createWriteStream(targetFilePath);
            stream.pipe(fileStream);

            return new Promise((resolve, reject) => {
                stream.on('end', () => {
                    resolve(`${userId}/${audioFileName}`);
                });
                stream.on('error', (error) => {
                    reject(SystemResponse.internalServerError('Something went wrong with playHt service.', error.message));
                });
            });
        } catch (error) {
            this.logger.error(error.message);
            throw (SystemResponse.internalServerError('Something went wrong with playHt service.', error.message));
        }
    }
}

export default PlayhtService;
