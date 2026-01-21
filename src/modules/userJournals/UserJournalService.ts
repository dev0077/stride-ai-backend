/* eslint-disable max-len */
import * as mongoose from 'mongoose';
import IUserJournal from './IUserJournal';
import UserJournalRepository from './repository/UserJournalRepository';
import ChatHistoryService from '../conversations/ConversationService';
import { Services } from '../../services/constants';
import { OpenAiService } from '../../services';
import * as journalPrompt from '../../libs/prompts/journal-creation-prompt';
import IChatHistoryDocument from '../conversations/repository/IConversationDocument';
import { Constants } from '../../Constants';
import BaseService from '../../services/BaseService';
import { SystemResponse } from '../../libs/response-handler';

class UserJournalService extends BaseService {
    private userJournalRepository: UserJournalRepository;

    constructor(res) {
        super(res, Services.USER_JOURNAL_SERVICE);
        this.userJournalRepository = new UserJournalRepository();
    }

    public async list(query?: {}, projection?): Promise<IUserJournal[]> {
        return this.userJournalRepository.list(query, projection);
    }

    public async create(query): Promise<IUserJournal> {
        return this.userJournalRepository.create(query);
    }

    public async get(query, projection?): Promise<IUserJournal> {
        return this.userJournalRepository.get(query, projection);
    }

    public async count(query): Promise<Number> {
        return this.userJournalRepository.count(query);
    }

    public async getByEmail(query): Promise<IUserJournal[]> {
        const { email } = query;
        return this.userJournalRepository.list({ email });
    }

    public async update(option: string, query): Promise<IUserJournal> {
        return this.userJournalRepository.update(option, query);
    }

    public async updateByField(options, itemsToUpdate: any): Promise<IUserJournal> {
        return this.userJournalRepository.updateByField(options, itemsToUpdate);
    }

    public async delete(query): Promise<mongoose.UpdateQuery<IUserJournal>> {
        const { id } = query;
        return this.userJournalRepository.delete({
            id,
        });
    }

    public async evaluateConversations(conversation: any) {
        const chatHistoryService: ChatHistoryService = conversation.services.get(
            Services.CHAT_HISTORY_SERVICE,
        );

        let parentConversation = null;
        let userConversation = null;
        let assistantConversation = null;
        let assistantContent = null;
        let userContent = null;

        conversation.messages.forEach((message) => {
            if (message.role === Constants.ASSISTANT) {
                assistantContent = message.content;
            } else {
                userContent = message.content;
            }
        });

        if (!conversation.parentMessageId) {
            parentConversation = await chatHistoryService.create({
                conversationId: null,
                role: Constants.ASSISTANT,
                content: assistantContent,
                parentMessageId: null,
                userId: conversation.userId,
            }, false);
        }
        userConversation = await chatHistoryService.create({
            conversationId: conversation.conversationId || parentConversation.conversationId,
            role: Constants.USER,
            content: userContent,
            parentMessageId: conversation.parentMessageId || parentConversation.id,
            userId: conversation.userId,
        }, false);

        assistantConversation = await chatHistoryService.create({
            conversationId: conversation.conversationId || parentConversation.conversationId,
            role: Constants.ASSISTANT,
            content: conversation.stream.content,
            parentMessageId: userConversation.id,
            userId: conversation.userId,
        }, false);

        this.logger.info({ message: 'Updating the userJournal with conversationId', _id: conversation.journalId });
        if (conversation.journalId) {
            await this.updateByField(
                { _id: conversation.journalId },
                { conversation_id: conversation.conversationId || parentConversation.conversationId },
            );
        }

        return {
            conversationId: conversation.conversationId || parentConversation.conversationId,
            parentMessageId: assistantConversation.id,
        };
    }

    public async getJournalSummary(journalId, services) {
        const openAI: OpenAiService = services.get(Services.OPEN_AI);
        const userJournalService: UserJournalService = services.get(Services.USER_JOURNAL_SERVICE);
        const conversationService: ChatHistoryService = services.get(Services.CHAT_HISTORY_SERVICE);
        const usersJournal = await userJournalService.get({ _id: journalId });

        if (usersJournal) {
            this.logger.info({ message: 'Users journal :', usersJournal });
            const conversations : IChatHistoryDocument[] = await conversationService.list({ conversationId: usersJournal.conversation_id });
            const prompt = journalPrompt.default.journalCreationPrompt;
            this.logger.info({ message: 'Journal creation prompt', prompt });
            const messages = [
                {
                    role: Constants.SYSTEM,
                    content: JSON.stringify(prompt, null, 0),
                },
            ];

            conversations.forEach((conversation) => messages.push({ role: conversation.get('role'), content: conversation.get('content') }));
            messages.push({ role: Constants.USER, content: 'I am done' });
            const journal = await openAI.chatComplete(messages);
            const { content } = journal.choices[0].message;
            this.logger.info({ message: 'Journal content :', content });

            if (content.search('Journal Entry') !== -1 && content.search('Reflection') !== -1) {
                await this.updateByField(
                    { _id: journalId },
                    { journal: content },
                );
            }
            return content;
        }
        throw (SystemResponse.notFoundError('No Journal found', 'Not found error'));
    }
}

export default UserJournalService;
