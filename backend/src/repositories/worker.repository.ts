import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Worker } from '../entities/worker.entity';

@Injectable()
export class WorkerRepository {
  constructor(
    @InjectRepository(Worker)
    private readonly repository: Repository<Worker>,
  ) { }

  // Lấy danh sách người lao động
  async findAll(): Promise<Worker[]> {
    return this.repository.find({
      where: { deletedAt: IsNull() },
      relations: { user: true, skills: true },
      order: { id: 'ASC' },
    });
  }

  // Tìm người lao động theo ID
  async findById(id: string): Promise<Worker | null> {
    return this.repository.findOne({
      where: {
        id,
        deletedAt: IsNull(),
      },
      relations: { user: true, skills: true },
    });
  }

  // Tìm người lao động theo mã
  async findByCode(code: string): Promise<Worker | null> {
    return this.repository.findOne({
      where: {
        code,
        deletedAt: IsNull(),
      },
      relations: { user: true },
    });
  }

  // Tìm người lao động theo số điện thoại
  async findByPhone(phone: string): Promise<Worker | null> {
    return this.repository.findOne({
      where: {
        phone,
        deletedAt: IsNull(),
      },
    });
  }

  // Tìm người lao động theo userId, kèm tài khoản và chuyên môn
  async findByUserId(userId: string): Promise<Worker | null> {
    return this.repository.findOne({
      where: {
        userId,
        deletedAt: IsNull(),
      },
      relations: {
        user: true,
        skills: true,
      },
    });
  }

  // Tạo người lao động
  async create(data: Partial<Worker>): Promise<Worker> {
    const worker = this.repository.create(data);
    return this.repository.save(worker);
  }

  // Cập nhật người lao động
  async update(
    id: string,
    data: Partial<Worker>,
  ): Promise<Worker | null> {
    await this.repository.update(id, data);
    return this.findById(id);
  }

  // Xóa mềm người lao động
  async softDelete(id: string): Promise<boolean> {
    const result = await this.repository.update(
      { id, deletedAt: IsNull() },
      { deletedAt: new Date() },
    );

    return (result.affected ?? 0) > 0;
  }
}