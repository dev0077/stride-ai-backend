import mongoose from "mongoose";
import ConstantsRepository from "./repository/ConstantsRepository";
import IConstantsModel from "./repository/IConstantsModel";

class ConstantService {

    private constantsRepository: ConstantsRepository;

    public constructor() {
        this.constantsRepository = new ConstantsRepository();
    }

    public async get(query): Promise<IConstantsModel> {
        return this.constantsRepository.get(query);
    }
}

export default ConstantService;