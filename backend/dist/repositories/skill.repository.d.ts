import { Skill } from "../entities/skill.entity";
import { Repository } from "typeorm";
export declare class SkillRepository {
    private readonly repository;
    constructor(repository: Repository<Skill>);
    findAll(): Promise<Skill[]>;
}
