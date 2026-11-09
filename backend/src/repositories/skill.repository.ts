import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Skill } from '../entities/skill.entity';
import { In, Repository } from 'typeorm';

@Injectable()
export class SkillRepository {
  constructor(
    @InjectRepository(Skill)
    private readonly repository: Repository<Skill>,
  ) { }

  // Lấy danh sách kỹ năng
  async findAll(): Promise<Skill[]> {
    return this.repository.find({
      order: { id: 'ASC' },
    });
  }

  // Lấy danh sách kỹ năng theo ID
  async findByIds(ids: number[]): Promise<Skill[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.repository.find({
      where: {
        id: In(ids),
      },
    });
  }
}