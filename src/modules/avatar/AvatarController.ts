/* eslint-disable max-len */
import { Services } from '../../services/constants';
import { GetimgService, PlayhtService } from '../../services';
import UserGenerationService from '../usergenerations/UserGenerationService';
import { UserConstants } from '../user/UserConstants';
import { SystemResponse } from '../../libs/response-handler';

class AvatarController {
    // eslint-disable-next-line class-methods-use-this, consistent-return
    public async create(req, res, next) {
        const { locals: { logger }, services } = res;
        try {
            const {
                gender, skinTone, imageStyle, image,
            } = req.body;
            let prompt = '';
            let params: any = {
                strength: 0,
                steps: 0,
                guidance: 0,
                height: 512,
                width: 512,
            };
            if (imageStyle === 'Whimsical') {
                prompt = `AI Avatar, like a ${gender} cartoon character, designed by Pixar animation studios, with goofy expressions, ${skinTone} as skin tone, high-resolution`;
                params = {
                    strength: 0.6,
                    steps: 30,
                    guidance: 12,
                };
            } else {
                prompt = `${gender === 'male' ? 'John' : 'Stella'} as a HISTORICAL EGYPTIAN ${gender === 'male' ? 'KING' : 'QUEEN'} style, decorated with ornaments, au naturel, Same face, cute smile, hyper detailed, studio quality, smooth render, unreal engine 5 rendered, octane rendered, symmetrical 8k`;
                params = {
                    strength: 0.5,
                    steps: 50,
                    guidance: 20,
                };
            }

            const getimgService: GetimgService = services.get(Services.GETIMG_SERVICE);
            const data = await getimgService.getImg(prompt, image, params);
            if (data.error) {
                throw (SystemResponse.badRequestError('Currently facing some issue to generate avatars. Please try after some time', data.error.message));
            }
            return res.send({
                status: 'success',
                data: {
                    image: data.image,
                },
            });
        } catch (error) {
            logger.error({ message: error.message });
            next(error);
        }
    }

    // eslint-disable-next-line class-methods-use-this, consistent-return
    public async voiceCloning(req, res, next) {
        const { locals: { logger }, services } = res;
        try {
            if (!req.body.originalImage) {
                return res.send({ error: 'Please pass originalImage.' });
            } if (!req.body.aiGeneratedImage) {
                return res.send({ error: 'Please pass aiGeneratedImage.' });
            }

            const userGenerationService: UserGenerationService = services.get(
                Services.USER_GENERATION_SERVICE,
            );

            const {
                originalImage, aiGeneratedImage, userId, textMsg, type,
            } = req.body;

            const playhtService: PlayhtService = res.services.get(Services.PLAYHT_SERVICE);
            const getimgService: GetimgService = res.services.get(Services.GETIMG_SERVICE);

            const originalImgPath = getimgService.base64ToImageFileInfo(originalImage, userId);
            const aiAvatarImgPath = getimgService.base64ToImageFileInfo(aiGeneratedImage, userId);
            if (type === UserConstants.IMAGE_GENERATION) {
                const getImageCount = await userGenerationService.count({
                    type: UserConstants.IMAGE_GENERATION, user_id: userId, 'image.name': { $ne: null },
                });
                await userGenerationService.create(
                    {
                        user_id: userId,
                        type,
                        image: {
                            reference_image: originalImgPath,
                            avatar_image: aiAvatarImgPath,
                            name: `image ${Number(getImageCount) + 1}`,
                        },
                        voice: {},
                    },
                );

                return res.send({
                    message: 'avatar and clone voice updated successfully.',
                    data: {
                        profileImage: originalImgPath,
                        clonedVoiceId: '',
                        recordedVoice: '',
                        avatarImage: aiAvatarImgPath,
                        aiClonedVoice: '',
                    },
                });
            }
            const clonedata = await playhtService.voiceCloning(userId, req.file.filename);
            if (clonedata.error) {
                throw (SystemResponse.badRequestError('Currently facing some issue to generate voice cloning. Please try after some time', clonedata.error));
            }
            // eslint-disable-next-line max-len
            const aivoice = await playhtService.generateVoice(clonedata.data.id, textMsg);

            if (type === UserConstants.VOICE_GENERATION) {
                const getVoiceCount = await userGenerationService.count({
                    type: UserConstants.VOICE_GENERATION, user_id: userId, 'voice.name': { $ne: null },
                });
                await userGenerationService.create(
                    {
                        user_id: userId,
                        type,
                        image: {},
                        voice: {
                            cloned_voice_id: clonedata.data.id,
                            recorded_voice: `${userId}/${req.file.filename}`,
                            ai_cloned_voice: aivoice,
                            name: `Voice ${Number(getVoiceCount) + 1}`,
                        },
                    },
                );

                return res.send({
                    message: 'avatar and clone voice updated successfully.',
                    data: {
                        profileImage: originalImgPath,
                        clonedVoiceId: clonedata?.data?.id,
                        recordedVoice: `${userId}/${req.file.filename}`,
                        avatarImage: aiAvatarImgPath,
                        aiClonedVoice: aivoice,
                    },
                });
            }
        } catch (error) {
            logger.error({ message: error.message });
            next(error);
        }
    }

    public async previewVoiceClone(req, res, next) {
        const { locals: { logger }, services } = res;
        try {
            const {
                userId, textMsg, cloneId,
            } = req.body;

            const playhtService: PlayhtService = services.get(Services.PLAYHT_SERVICE);
            const aivoice = await playhtService.textToSpeechStreaming(cloneId, textMsg, userId);
            return res.send({
                message: 'avatar and clone voice updated successfully.',
                data: {
                    clonedVoiceId: cloneId,
                    aiClonedVoice: aivoice,
                },
            });
        } catch (error) {
            logger.error({ message: error.message });
            next(error);
        }
    }

    public async fetchUserGenerations(req, res, next) {
        const { locals: { logger }, services } = res;
        try {
            const { userId } = req.params;

            const userGenerationService: UserGenerationService = services.get(Services.USER_GENERATION_SERVICE);
            const usercontents = await userGenerationService?.getByUserid({ user_id: userId }, { 'voice.ai_cloned_voice': 1 }).then((response) => response);
            return res.send({
                message: 'Avatar images fetched and voices fetched.',
                data: usercontents,
            });
        } catch (error) {
            logger.error({ message: error.message });
            next(error);
        }
    }
}

export default new AvatarController();
