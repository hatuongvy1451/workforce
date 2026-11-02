import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';

import { TaskAssignment } from '../entities/task-assignment.entity';

@Injectable()
export class TaskAssignmentRepository {
    constructor(
        @InjectRepository(TaskAssignment)
        private readonly repository: Repository<TaskAssignment>,
    ) {}

    // Lấy phân công đang hoạt động của công việc
    async findActiveByTaskId(
        taskId: string,
    ): Promise<TaskAssignment | null> {
        return this.repository.findOne({
            where: {
                taskId,
                endedAt: IsNull(),
            },
            relations: {
                worker: {
                    user: true,
                },
            },
        });
    }

    // Lấy tất cả phân công của một công việc
    async findByTaskId(taskId: string): Promise<TaskAssignment[]> {
        return this.repository.find({
            where: {
                taskId,
            },
            relations: {
                worker: {
                    user: true,
                },
            },
            order: {
                assignedAt: 'DESC',
            },
        });
    }

    // Tạo phân công mới
    async create(data: Partial<TaskAssignment>): Promise<TaskAssignment> {
        const assignment = this.repository.create(data);
        return this.repository.save(assignment);
    }

    // Tìm phân công theo ID
    async findById(id: string): Promise<TaskAssignment | null> {
        return this.repository.findOne({
            where: { id },
            relations: {
                worker: {
                    user: true,
                },
            },
        });
    }

    // Lưu thông tin phân công
    async save(assignment: TaskAssignment): Promise<TaskAssignment> {
        return this.repository.save(assignment);
    }
}