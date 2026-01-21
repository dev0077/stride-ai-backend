/* eslint-disable consistent-return */
/* eslint-disable class-methods-use-this */
import { Readable } from 'stream';
import { ChatOpenAI } from 'langchain/chat_models/openai';
import { initializeAgentExecutorWithOptions } from 'langchain/agents';
import { BufferMemory, ChatMessageHistory } from 'langchain/memory';
import { HumanMessage, AIMessage } from 'langchain/schema';
import { RunnableBranch } from 'langchain/schema/runnable';
import ChatHistoryService from './ConversationService';
import { OpenAiService } from '../../services';
import { Services } from '../../services/constants';
import { SystemResponse } from '../../libs/response-handler';
import * as chatHistoryPrompt from '../../libs/prompts/chat-history-prompt';
import UserPreferenceService from '../userPreference/UserPreferenceService';
import ComprehensiveService from '../comprehensive/ComprehensiveService';
import multimediaPrompt from '../../libs/prompts/multimedia-query-system-prompt';

class ChatHistoryController {
    private static instance;

    public static getInstance() {
        if (!ChatHistoryController.instance) {
            ChatHistoryController.instance = new ChatHistoryController();
        }

        return ChatHistoryController.instance;
    }

    public create = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const chatHistoryService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const comprehensiveService: ComprehensiveService = services.get(
            Services.COMPREHENSIVE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);
        const {
            body: {
                intent, conversationId = null, greeting = null, parentMessageId = null,
            },
        } = req;
        const userId = user.data.id;
        try {
            const preferenceQuery = conversationId ? { userId, conversationId, type: 'conversation' } : { userId, conversationId, type: null };
            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                preferenceQuery.userId,
                preferenceQuery.conversationId,
                preferenceQuery.type,
            );

            const depthLevel = await comprehensiveService.getDepthLevel();

            const depth = depthLevel.values.find((dl) => dl.name === userPreferences.depth);

            const prompt = chatHistoryPrompt.default.replace(/\$depth_level/g, depth.description).replace(/\$learning_level/g, userPreferences.learning_level);

            const messages = [
                {
                    role: 'system',
                    content: JSON.stringify(prompt, null, 0),
                },
            ];
            let streamingData = '';
            const embeddingIntent = await openAI.createEmbedding(intent);
            if (conversationId) {
                const searchedData: any = await chatHistoryService.aggregate(
                    { embeddingIntent, conversationId },
                );
                searchedData.forEach((ele) => {
                    messages.push({ role: ele.role, content: ele.content });
                });
            } else {
                messages.push({ role: 'assistant', content: greeting });
            }

            messages.push({ role: 'user', content: intent });

            const stream = await openAI.chatCompleteStreamV1(messages);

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

            readable.on('error', (err) => {
                throw err;
            });

            readable.on('end', async () => {
                let systemInsert = null;
                let assistantInsert = null;
                let intentInsert = null;
                if (streamingData !== '') {
                    const embeddingData = await openAI.createEmbedding(streamingData);

                    if (!parentMessageId) {
                        systemInsert = await chatHistoryService.create({
                            conversationId,
                            role: 'system',
                            content: intent,
                            embeddings: [],
                            parentMessageId,
                            createdAt: Date.now(),
                            updateAt: Date.now(),
                            userId,
                        });
                    }

                    if (greeting) {
                        await chatHistoryService.create({
                            conversationId: conversationId || systemInsert.id,
                            role: 'assistant',
                            content: greeting,
                            embeddings: [],
                            parentMessageId: null,
                            createdAt: Date.now(),
                            updateAt: Date.now(),
                            userId,
                        });
                    }

                    intentInsert = await chatHistoryService.create({
                        conversationId: conversationId || systemInsert.id,
                        role: 'user',
                        content: intent,
                        embeddings: embeddingIntent,
                        parentMessageId: parentMessageId || systemInsert.id,
                        createdAt: Date.now(),
                        updateAt: Date.now(),
                        userId,
                    });

                    assistantInsert = await chatHistoryService.create({
                        conversationId: conversationId || systemInsert.id,
                        role: 'assistant',
                        content: streamingData,
                        embeddings: embeddingData,
                        parentMessageId: intentInsert.id,
                        createdAt: Date.now(),
                        updateAt: Date.now(),
                        userId,
                    });

                    const currUserPreferences = await userPreferenceService.list(
                        { userId, conversationId },
                    );
                    // eslint-disable-next-line max-len
                    const preferenceData = currUserPreferences.filter((ele) => ((ele.conversationId && ele.conversationId.toString() === conversationId)));
                    if (!preferenceData.length) {
                        await userPreferenceService.create({
                            preferences: currUserPreferences[0].preferences,
                            userId,
                            type: 'CONVERSATIONS',
                            conversationId: conversationId || systemInsert.id,
                        });
                    }
                }
                res.end(`data: ${JSON.stringify({
                    conversationId: conversationId || systemInsert.id,
                    parentMessageId: assistantInsert.id,
                    // id: assistantInsert.id,
                })}\n\n`);
            });
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public getChatThreads = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const chatHistoryService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
        const userId = user.data.id;
        try {
            const chatList = await chatHistoryService.list(
                { userId, role: 'system' },
                {
                    content: 1, role: 1, _id: 1, userId: 1,
                },
            );
            return res.send(SystemResponse.success('chat fetched successfully', chatList));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public getChatHistory = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const { params: { conversationId } } = req;
        const chatHistoryService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
        const userId = user.data.id;
        try {
            const chatList = await chatHistoryService.list(
                { userId, conversationId },
                {
                    content: 1, role: 1, _id: 1, userId: 1, conversationId: 1, parentMessageId: 1,
                },
            );
            return res.send(SystemResponse.success('chat fetched successfully', chatList));
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };

    public multimediaChat = async (req, res) => {
        const { locals: { logger, user }, services } = res;
        const chatHistoryService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
        const userPreferenceService: UserPreferenceService = services.get(
            Services.USER_PREFERENCE_SERVICE,
        );
        const chat = new ChatOpenAI({ modelName: 'gpt-4', temperature: 0, streaming: true });
        const comprehensiveService: ComprehensiveService = services.get(
            Services.COMPREHENSIVE_SERVICE,
        );
        const openAI: OpenAiService = services.get(Services.OPEN_AI);
        const {
            body: {
                intent, conversationId = null, greeting = null, parentMessageId = null,
                multiMediaType = 'image',
            },
        } = req;
        const userId = user.data.id;
        try {
            const preferenceQuery = conversationId ? { userId, conversationId, type: 'conversation' } : { userId, conversationId, type: null };
            const userPreferences = await userPreferenceService.getUserPreferencesPrompt(
                preferenceQuery.userId,
                preferenceQuery.conversationId,
                preferenceQuery.type,
            );

            const depthLevel = await comprehensiveService.getDepthLevel();

            const depth = depthLevel.values.find((dl) => dl.name === userPreferences.depth);

            let mediaPromptVariable = '';
            const messages = [];
            let streamingData = '';

            const embeddingIntent = await openAI.createEmbedding(intent);
            if (conversationId) {
                const searchedData: any = await chatHistoryService.aggregate(
                    { embeddingIntent, conversationId },
                );
                searchedData.forEach(async (ele) => {
                    messages.push([ele.role, ele.content]);
                });
            } else {
                messages.push(['assistant', greeting]);
            }
            const tools = [
                openAI.getImages(),
            ];

            const agentExecutor = await initializeAgentExecutorWithOptions(tools, chat, {
                agentType: 'zero-shot-react-description',
                agentArgs: {
                    prefix: `You are a learning assistant and will be helping to generate image urls with the help of tool.
                    Below are some of the rules you have to follow.
                            - You should return only tool response as it is.
                            - Provide me atleast 5 image urls.
                            - Don't generate image urls from your end.
                            - Always consider privious chat before responding. The previous chat is given below.
                            ${JSON.stringify(messages)}
                            `,
                },
                verbose: false,
            });

            const mediaTypedata = await agentExecutor.call({
                input: req.body.intent,
            });
            if (multiMediaType === 'video') {
                mediaPromptVariable = 'and video urls with thumbnails in markdown language form';
            } else {
                mediaPromptVariable = 'and image urls in markdown language form';
            }
            const prompt = multimediaPrompt.replace(/\$mediaPrompt/g, mediaPromptVariable).replace(/\$depth_level/g, depth.description).replace(/\$learning_level/g, userPreferences.learning_level).replace(/\$list/g, `${mediaTypedata.output}`);
            res.setHeader('Content-Type', 'text/event-stream');
            const stream = await chat.stream([...messages, ['system', prompt], ['user', `${intent}`]]);

            // eslint-disable-next-line no-restricted-syntax
            for await (const chunk of stream) {
                streamingData += chunk.content;
                res.write(`data: ${JSON.stringify({ content: chunk.content })}\n\n`);
                res.flush();
            }
            let systemInsert = null;
            let assistantInsert = null;
            let intentInsert = null;
            if (streamingData !== '') {
                const embeddingData = await openAI.createEmbedding(streamingData);

                if (!parentMessageId) {
                    systemInsert = await chatHistoryService.create({
                        conversationId,
                        role: 'system',
                        content: intent,
                        embeddings: [],
                        parentMessageId,
                        createdAt: Date.now(),
                        updateAt: Date.now(),
                        userId,
                    });
                }

                if (greeting) {
                    await chatHistoryService.create({
                        conversationId: conversationId || systemInsert.id,
                        role: 'assistant',
                        content: greeting,
                        embeddings: [],
                        parentMessageId: null,
                        createdAt: Date.now(),
                        updateAt: Date.now(),
                        userId,
                    });
                }

                intentInsert = await chatHistoryService.create({
                    conversationId: conversationId || systemInsert.id,
                    role: 'user',
                    content: intent,
                    embeddings: embeddingIntent,
                    parentMessageId: parentMessageId || systemInsert.id,
                    createdAt: Date.now(),
                    updateAt: Date.now(),
                    userId,
                });

                assistantInsert = await chatHistoryService.create({
                    conversationId: conversationId || systemInsert.id,
                    role: 'assistant',
                    content: streamingData,
                    embeddings: embeddingData,
                    parentMessageId: intentInsert.id,
                    createdAt: Date.now(),
                    updateAt: Date.now(),
                    userId,
                });

                const currUserPreferences = await userPreferenceService.list(
                    { userId, conversationId },
                );
                // eslint-disable-next-line max-len
                const preferenceData = currUserPreferences.filter((ele) => ((ele.conversationId && ele.conversationId.toString() === conversationId)));
                if (!preferenceData.length) {
                    await userPreferenceService.create({
                        preferences: currUserPreferences[0].preferences,
                        userId,
                        type: 'CONVERSATIONS',
                        conversationId: conversationId || systemInsert.id,
                    });
                }
            }
            res.end(`data: ${JSON.stringify({
                conversationId: conversationId || systemInsert.id,
                parentMessageId: assistantInsert.id,
            })}\n\n`);
        } catch (err) {
            logger.error(err);
            return res.send(SystemResponse.internalServerError('Something Went Wrong', err));
        }
    };
}

export default ChatHistoryController.getInstance();
