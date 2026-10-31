import { SkillService } from '../services/skill.service';
import { Skill } from '../entities/skill.entity';
export declare class SkillController {
    private readonly skillService;
    constructor(skillService: SkillService);
    findAll(): Promise<Skill[]>;
}
