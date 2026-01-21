import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class ComprehensiveSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            name: {
                type: String,
            },
            values: [{
                name: String,
                description: String,
            }],
            description: {
                type: String,
            },
            isMultiSelect: Boolean,
        };
        super(baseSchema, options);
    }
}
