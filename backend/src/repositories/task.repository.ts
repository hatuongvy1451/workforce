import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, EntityManager } from 'typeorm';

import { Task } from '../entities/task.entity';
import { TaskFeedback } from '../entities/task-feedback.entity';
import { TaskAssignment } from '../entities/task-assignment.entity';

@Injectable()
export class TaskRepository {
    constructor(
        @InjectRepository(Task)
        private readonly taskRepository: Repository<Task>,

        @InjectRepository(TaskAssignment)
        private readonly taskAssignmentRepository: Repository<TaskAssignment>,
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
                feedbacks: true,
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
            .leftJoinAndSelect(
                'task.feedbacks',
                'feedback',
                'feedback.assignment_id = assignment.id',
            )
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

    // Cập nhật trạng thái công việc
    async updateStatus(
        id: string,
        status: string,
        reason?: string,
    ): Promise<Task | null> {
        const task = await this.taskRepository.findOne({
            where: {
                id,
                deletedAt: IsNull(),
            },
        });

        if (!task) {
            return null;
        }

        if (status === 'REJECTED') {
            if (!reason?.trim()) {
                throw new BadRequestException(
                    'Vui lòng cung cấp lý do từ chối',
                );
            }

            const assignment = await this.taskAssignmentRepository.findOne({
                where: {
                    taskId: id,
                    endedAt: IsNull(),
                },
            });

            if (!assignment) {
                throw new BadRequestException(
                    'Công việc chưa được phân công',
                );
            }

            await this.taskRepository.manager.transaction(
                async (manager) => {
                    const feedbackRepository =
                        manager.getRepository(TaskFeedback);

                    // Kiểm tra feedback đang mở của assignment
                    const existingFeedback = await feedbackRepository.findOne({
                        where: {
                            assignmentId: assignment.id,
                            status: 'OPEN',
                        },
                    });

                    if (existingFeedback) {
                        throw new BadRequestException(
                            'Bạn đã gửi yêu cầu từ chối công việc này và đang chờ xử lý',
                        );
                    }

                    // Cập nhật trạng thái công việc
                    task.status = 'REJECTED';
                    await manager.save(Task, task);

                    // Tạo feedback mới
                    const feedback = feedbackRepository.create({
                        taskId: id,
                        assignmentId: assignment.id,
                        reason: reason.trim(),
                        status: 'OPEN',
                    });

                    await feedbackRepository.save(feedback);
                },
            );

            return task;
        }

        task.status = status;
        return this.taskRepository.save(task);
    }
}
