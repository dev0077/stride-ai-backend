import fetch from 'node-fetch';
import * as fs from 'fs';
import * as path from 'path';
import BaseService from '../BaseService';
import configurations from '../../config/configuration';

class GetimgService extends BaseService {
    private apiKey: string;

    private sdxlURL: string;

    constructor(res, serviceName) {
        super(res, serviceName);
        this.apiKey = configurations.getImgApiKey;
        this.sdxlURL = configurations.getImgSdxlUrl;
    }

    public async getImg(prompt, image, params) {
        try {
            const options = {
                method: 'POST',
                headers: {
                    accept: 'application/json',
                    'content-type': 'application/json',
                    authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    prompt, image, negative_prompt: 'Disfigured, blurry, nude', strength: params.strength, steps: params.steps, guidance: params.guidance,
                }),
            };
            const res = await fetch(this.sdxlURL, options);
            const data = await res.json();
            return data;
        } catch (error) {
            this.logger.error(error);
            throw new Error('Something went wrong with getImg service');
        }
    }

    // eslint-disable-next-line class-methods-use-this
    public base64ToImageFileInfo(b64, userId) {
        let fileInfo = { type: '', ext: '' };
        const signatures = {
            JVBERi0: { type: 'application/pdf', ext: 'pdf' },
            R0lGODdh: { type: 'image/gif', ext: 'gif' },
            R0lGODlh: { pe: 'image/gif', ext: 'gif' },
            iVBORw0KGgo: { type: 'image/png', ext: 'png' },
            '/9j/': { type: 'image/jpg', ext: 'jpg' },
        };
        // eslint-disable-next-line no-restricted-syntax
        for (const s in signatures) {
            if (b64.indexOf(s) === 0) {
                fileInfo = signatures[s];
            }
        }
        const originalImageBuffer = Buffer.from(b64, 'base64');
        const imageFileName = Math.floor(Math.random() * 100000);
        if (!fs.existsSync(path.join(__dirname, `../../../../public/avatars/${userId}`))) {
            fs.mkdirSync(path.join(__dirname, `../../../../public/avatars/${userId}`));
        }
        fs.writeFileSync(path.join(__dirname, `../../../../public/avatars/${userId}/${imageFileName}.${fileInfo.ext}`), originalImageBuffer, { encoding: 'base64' });
        return `${userId}/${imageFileName}.${fileInfo.ext}`;
    }
}

export default GetimgService;
