import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Skill } from "../entities/skill.entity";
import { IsNull, Repository } from "typeorm";

@Injectable()
export class SkillRepository {
  constructor(
    @InjectRepository(Skill)
    private readonly repository: Repository<Skill>,
  ) {}

    // Lấy danh sách kỹ năng
    async findAll(): Promise<Skill[]> {
        return this.repository.find({
            order: { id: 'ASC' },
        });
    }   
}