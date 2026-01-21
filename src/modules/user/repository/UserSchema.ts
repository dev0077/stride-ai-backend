import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class UserSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            first_name: {
                type: String,
            },
            last_name: {
                type: String,
            },
            email: {
                type: String,
            },
            password: {
                type: String,
            },
            hasPreferences: {
                type: Boolean,
                default: false,
            },
            image: {
                avatar: {
                    type: String,
                },
                generation_id: {
                    type: String,
                },
            },
            voice: {
                cloned_voice_id: {
                    type: String,
                },
                name: {
                    type: String,
                },
                sample: {
                    type: String,
                },
                generation_id: {
                    type: String,
                },
            },
        };
        super(baseSchema, options);
    }
}
