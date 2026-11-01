import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, EntityManager } from 'typeorm';

import { Task } from '../entities/task.entity';

@Injectable()
export class TaskRepository {
    constructor(
        @InjectRepository(Task)
        private readonly taskRepository: Repository<Task>,
    ) { }

    // Lấy danh sách công việc
    async findAll(): Promise<Task[]> {
        return this.taskRepository.find({
            where: {
                deletedAt: IsNull(),
            },
            relations: {
                company: true,
                skill: true,
                serviceType: true,
                assignments: {
                    worker: true,
                },
            },
            order: {
                id: 'DESC',
            },
        });
    }

    // Lấy chi tiết công việc
    async findById(id: string): Promise<Task | null> {
        return this.taskRepository.findOne({
            where: {
                id,
                deletedAt: IsNull(),
            },
            relations: {
                company: true,
                skill: true,
            },
        });
    }

    // Tìm công việc theo mã
    async findByCode(code: string): Promise<Task | null> {
        return this.taskRepository.findOne({
            where: {
                code,
                deletedAt: IsNull(),
            },
            relations: {
                company: true,
                skill: true,
            },
        });
    }

    // Tìm công việc theo ID của người lao động
    async findMyTasks(userId: string): Promise<Task[]> {
        return this.taskRepository
            .createQueryBuilder('task')
            .innerJoin(
                'task_assignments',
                'assignment',
                'assignment.task_id = task.id',
            )
            .innerJoin(
                'workers',
                'worker',
                'worker.id = assignment.worker_id',
            )
            .where('worker.user_id = :userId', { userId })
            .andWhere('assignment.ended_at IS NULL')
            .andWhere('task.deleted_at IS NULL')
            .distinct(true)
            .leftJoinAndSelect('task.serviceType', 'serviceType')
            .leftJoinAndSelect('task.skill', 'skill')
            .leftJoinAndSelect('task.company', 'company')
            .getMany();
    }

    // Tạo công việc
    async create(
        data: Partial<Task>,
        manager?: EntityManager,
    ): Promise<Task> {
        const repository = manager
            ? manager.getRepository(Task)
            : this.taskRepository;

        const task = repository.create(data);

        return repository.save(task);
    }

    // Cập nhật công việc
    async update(
        id: string,
        data: Partial<Task>,
        manager?: EntityManager,
    ): Promise<Task | null> {
        const repository = manager
            ? manager.getRepository(Task)
            : this.taskRepository;

        const task = await repository.findOne({
            where: {
                id,
                deletedAt: IsNull(),
            },
        });

        if (!task) {
            return null;
        }

        Object.assign(task, data);

        return repository.save(task);
    }

    // Xóa công việc
    async delete(id: string, manager: EntityManager): Promise<boolean> {
        const taskRepository = manager.getRepository(Task);

        const result = await taskRepository.delete({ id });

        return (result.affected ?? 0) > 0;
    }

    // Kiểm tra mã công việc đã tồn tại
    async existsByCode(code: string): Promise<boolean> {
        const count = await this.taskRepository.count({
            where: {
                code,
                deletedAt: IsNull(),
            },
        });

        return count > 0;
    }

    async updateStatus(id: string, status: string): Promise<Task | null> {
        const task = await this.taskRepository.findOne({
            where: {
                id,
                deletedAt: IsNull(),
            },
        });

        if (!task) {
            return null;
        }

        task.status = status;
        return this.taskRepository.save(task);
    }
}
