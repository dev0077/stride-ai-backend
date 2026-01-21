/* eslint-disable consistent-return */
/* eslint-disable max-len */
/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
import { Readable } from 'stream';
import { SystemResponse } from '../../libs/response-handler';
import { Services } from '../../services/constants';
import UserJournalService from './UserJournalService';
import * as journalConversationPrompt from '../../libs/prompts/journal-conversation-prompt';
import ConstantService from '../constants/ConstantService';
import { OpenAiService } from '../../services';
import { Constants } from '../../Constants';
import ChatHistoryService from '../conversations/ConversationService';

class UserJournalController {
    private static instance;

    public static getInstance() {
        if (!UserJournalController.instance) {
            UserJournalController.instance = new UserJournalController();
        }

        return UserJournalController.instance;
    }

    // eslint-disable-next-line class-methods-use-this
    public create = async (req, res, next) => {
        const { locals: { logger }, services } = res;
        const userJournalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
        try {
            const {
                userId: user_id, userDay: user_day, userEmotion: user_emotion,
            } = req.body;
            const insertDoc = await userJournalService.create({
                user_id, user_day, user_emotion,
            });
            return res.send(SystemResponse.success('User journal created', insertDoc));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            next(err);
        }
    };

    public update = async (req, res, next) => {
        const { locals: { logger }, services } = res;
        const userJournalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
        try {
            const {
                userId: user_id, conversationId: conversation_id,
            } = req.body;
            const updateDoc = await userJournalService.updateByField(
                { user_id },
                { conversation_id },
            );
            return res.send(SystemResponse.success('User journal updated', updateDoc));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            next(err);
        }
    };

    public createConversation = async (req, res, next) => {
        const { locals: { logger, user }, services } = res;
        try {
            const openAI: OpenAiService = services.get(Services.OPEN_AI);
            const journalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
            const constantService: ConstantService = services.get(Services.CONSTANTS_SERVICE);
            const chatHistoryService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
            const {
                conversationId = null,
                parentMessageId = null,
                messages,
                journalId = null,

            } = req.body;

            const userId = user.data.id;

            const userConstant = (await constantService.get({ type: Constants.QUESTIONS })).data;
            const questions: string = userConstant.join('\n-');

            const prompt = journalConversationPrompt.default.replace(/\$questions/g, questions);
            const embeddingIntent = null;

            logger.info({ message: 'Finals prompt :', prompt });
            const messageList = [
                {
                    role: Constants.SYSTEM,
                    content: JSON.stringify(prompt, null, 0),
                },
            ];

            let previousConversations = null;
            if (conversationId) {
                previousConversations = await chatHistoryService.list({ conversationId });
                previousConversations.forEach((conversation) => {
                    messageList.push({ role: conversation.role, content: conversation.content });
                });
            }

            messages.forEach((message) => {
                if (message.role === Constants.ASSISTANT) {
                    messageList.push({ role: Constants.ASSISTANT, content: message.content });
                } else {
                    messageList.push({ role: Constants.USER, content: message.content });
                }
            });

            logger.info({ message: 'Message List', messageList });
            const stream = await openAI.chatCompleteStreamV1(messageList);
            let streamingData = '';
            res.setHeader('Content-Type', 'text/event-stream');

            const readable = Readable.from(stream);

            res.write(`data: ${JSON.stringify({ role: 'assistant' })}\n\n`);
            res.flush();
            readable.on('data', (chunk) => {
                if (chunk?.streamData) {
                    streamingData += chunk.streamData;
                } else {
                    res.write(chunk);
                    res.flush();
                }
            });

            readable.on('error', (err: any) => {
                res.end(`data: ${JSON.stringify({
                    error: err.error.message,
                })}\n\n`);
            });

            readable.on('end', async () => {
                let conversation;
                if (streamingData !== '') {
                    conversation = await journalService.evaluateConversations({
                        journalId,
                        embeddingIntent,
                        services,
                        messages,
                        stream: { role: Constants.ASSISTANT, content: streamingData },
                        userId,
                        conversationId,
                        parentMessageId,
                    });
                }

                logger.info({ message: 'Conversation detail ', conversation });
                res.end(`data: ${JSON.stringify({
                    conversationId: conversation.conversationId,
                    parentMessageId: conversation.parentMessageId,
                })}\n\n`);
            });
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            next(err);
        }
    };

    public list = async (req, res, next) => {
        const { locals: { logger }, services } = res;
        const userJournalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
        try {
            const {
                userId, duration = null,
            } = req.params;
            let query: any = { user_id: userId };
            if (duration === 'lastWeek') {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const startOfCurrentWeek = new Date(today);
                startOfCurrentWeek.setDate(today.getDate() - today.getDay());
                const startOfPreviousWeek = new Date(startOfCurrentWeek);
                startOfPreviousWeek.setDate(startOfCurrentWeek.getDate() - 7);
                query = {
                    ...query,
                    createdAt: {
                        $gte: startOfPreviousWeek,
                        $lt: startOfCurrentWeek,
                    },
                };
            }
            const userJournalList = await userJournalService.list(query);
            return res.send(SystemResponse.success('User journal fetched successfully', userJournalList));
        } catch (err) {
            logger.error({ message: err.message, option: [{ Error: err.stack }] });
            next(err);
        }
    };

    public summary = async (req, res, next) => {
        const { locals: { logger }, services } = res;
        const {
            journalId,
        } = req.body;
        try {
            const journalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
            const content = await journalService.getJournalSummary(journalId, services);
            res.send(SystemResponse.success('Journal created', content));
        } catch (error) {
            logger.error({ message: error.message, option: [{ Error: error.stack }] });
            next(error);
        }
    };
}

export default UserJournalController.getInstance();
