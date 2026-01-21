import mongoose from 'mongoose';
import IChatHistoryDocument from './repository/IConversationDocument';
import ChatHistoryRepository from './repository/ConversationRepository';
import { OpenAiService } from '../../services';
import { Services } from '../../services/constants';
import BaseService from '../../services/BaseService';

class ChatHistoryService extends BaseService {
    private chatHistoryRepository: ChatHistoryRepository;

    constructor(res) {
        super(res, Services.CHAT_HISTORY_SERVICE);
        this.chatHistoryRepository = new ChatHistoryRepository();
        this.logger.info({ message: 'ChatHistoryService initialized successfully' });
    }

    public async list(query, projection?): Promise<IChatHistoryDocument[]> {
        return this.chatHistoryRepository.list(query, projection);
    }

    public async create(query, isEmbeddingRequired = true): Promise<IChatHistoryDocument> {
        const conversationId = (query.conversationId === null)
            ? new mongoose.Types.ObjectId().toString() : query.conversationId;
        if (isEmbeddingRequired) {
            const embeddings = await this.createEmbeddings(query.content);
            return this.chatHistoryRepository.create({ ...query, conversationId, embeddings });
        }
        return this.chatHistoryRepository.create({ ...query, conversationId });
    }

    public async insertMany(documents): Promise<IChatHistoryDocument> {
        return this.chatHistoryRepository.insertMany(documents);
    }

    public async get(query, projection?): Promise<IChatHistoryDocument> {
        return this.chatHistoryRepository.get(query, projection);
    }

    public async aggregate(options): Promise<IChatHistoryDocument> {
        const aggPipe = [
            {
                $search: {
                    knnBeta: {
                        vector: options.embeddingIntent,
                        path: 'embeddings',
                        filter: {
                            text: {
                                query: options.conversationId,
                                path: 'conversationId',
                            },
                        },
                        k: 3,
                    },
                },
            },
            {
                $project: {
                    content: 1,
                    role: 1,
                    conversationId: 1,
                    score: { $meta: 'searchScore' },
                },
            },
        ];
        return this.chatHistoryRepository.aggregate(aggPipe);
    }

    // eslint-disable-next-line class-methods-use-this
    public async createEmbeddings(content) {
        const openAI: OpenAiService = new OpenAiService();
        return openAI.createEmbedding(content);
    }
}

export default ChatHistoryService;
