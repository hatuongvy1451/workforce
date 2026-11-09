import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Skill } from '../entities/skill.entity';
import { SkillService } from '../services/skill.service';
import { SkillRepository } from '../repositories/skill.repository';
import { SkillController } from '../controllers/skill.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([Skill]),
    ],
    controllers: [SkillController],
    providers: [SkillRepository, SkillService],
    exports: [SkillRepository],
})
export class SkillModule { }
