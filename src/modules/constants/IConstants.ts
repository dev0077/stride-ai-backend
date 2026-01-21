import { Schema } from "mongoose";
import IEntity from "../../libs/entities/IEntity";

interface IConstants extends IEntity {
    _id?: string;
    type: string;
    data: Schema.Types.Mixed[];
}

export default IConstants;