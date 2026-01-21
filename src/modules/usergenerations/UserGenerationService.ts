import * as mongoose from 'mongoose';
import IUserGeneration from './IUserGeneration';
import UserGenerationRepository from './repository/UserGenerationRepository';
import { userGenerationModel } from './repository/UserGenerationModel';

class UserGenerationService {
    private userGenerationRepository: UserGenerationRepository;

    public constructor() {
        this.userGenerationRepository = new UserGenerationRepository();
    }

    public async list(limit: number, skip: number, projection?): Promise<IUserGeneration[]> {
        return this.userGenerationRepository.list({ limit, skip }, projection);
    }

    public async create(query): Promise<IUserGeneration> {
        return this.userGenerationRepository.create(query);
    }

    public async get(query, projection?): Promise<IUserGeneration> {
        return this.userGenerationRepository.get(query, projection);
    }

    public async count(query): Promise<Number> {
        return this.userGenerationRepository.count(query);
    }

    public async getByEmail(query): Promise<IUserGeneration[]> {
        const { email } = query;
        return this.userGenerationRepository.list({ email });
    }

    // eslint-disable-next-line class-methods-use-this
    public async getByUserid(query, {}): Promise<IUserGeneration[]> {
        const { user_id } = query;
        const usercontents = await userGenerationModel.aggregate([
            {
                $match: {
                    $or: [
                        { user_id: '' },
                        { user_id },
                    ],
                },
            },
            { $sort: { createdAt: 1 } },
            {
                $project: {
                    avatarImage: '$image.avatar_image',
                    clonedVoice: '$voice.cloned_voice_id',
                    aiVoiceSample: '$voice.ai_cloned_voice',
                    name: {
                        $cond: {
                            if: { $eq: ['type', 'imageGeneration'] },
                            then: '$image.name',
                            else: '$voice.name',
                        },
                    },
                },
            },
        ]);
        return usercontents;
    }

    public async update(option: string, query): Promise<IUserGeneration> {
        return this.userGenerationRepository.update(option, query);
    }

    public async updateByField(options, itemsToUpdate: any): Promise<IUserGeneration> {
        return this.userGenerationRepository.updateByField(options, itemsToUpdate);
    }

    public async delete(query): Promise<mongoose.UpdateQuery<IUserGeneration>> {
        const { id } = query;
        return this.userGenerationRepository.delete({
            id,
        });
    }
}

export default UserGenerationService;
