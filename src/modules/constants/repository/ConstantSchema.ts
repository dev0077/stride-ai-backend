import { Schema } from 'mongoose';
import BaseSchema from '../../../libs/BaseRepo/BaseSchema';

export default class ConstantsSchema extends BaseSchema {
    constructor(options: any) {
        const baseSchema = {
            _id: {
                type: String,
            },
            type: {
                type: String,
            },
            data: [{
                type: Schema.Types.Mixed
            }]
        };
        super(baseSchema, options);
    }
}
