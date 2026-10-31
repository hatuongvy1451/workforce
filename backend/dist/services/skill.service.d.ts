import { Skill } from "../entities/skill.entity";
import { SkillRepository } from "../repositories/skill.repository";
export declare class SkillService {
    private readonly skillRepository;
    constructor(skillRepository: SkillRepository);
    findAll(): Promise<Skill[]>;
}
