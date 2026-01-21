import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class UserGenerationSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            user_id: {
                type: String,
            },
            type: {
                type: String,
            },
            image: {
                type: Object,
                avatar_image: {
                    // return
                    type: String,
                },
                reference_image: {
                    type: String,
                },
                name: {
                    type: String,
                },
            },
            voice: {
                type: Object,
                recorded_voice: {
                    type: String,
                },
                cloned_voice_id: {
                    // return
                    type: String,
                },
                ai_cloned_voice: {
                    type: String,
                },
                name: {
                    type: String,
                },
            },
        };
        super(baseSchema, options);
    }
}
