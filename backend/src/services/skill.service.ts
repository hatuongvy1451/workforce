import { Injectable } from "@nestjs/common";
import { Skill } from "../entities/skill.entity";
import { SkillRepository } from "../repositories/skill.repository";


@Injectable()
export class SkillService {
  constructor(private readonly skillRepository: SkillRepository) {}

  async findAll(): Promise<Skill[]> {
    return this.skillRepository.findAll();
  }
}