import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { DataSource, IsNull } from 'typeorm';

import { TaskRepository } from '../repositories/task.repository';
import { Task } from '../entities/task.entity';
import { Worker } from '../entities/worker.entity';
import { TaskAssignment } from '../entities/task-assignment.entity';
import { TaskHistory } from '../entities/task-history.entity';

import { CreateTaskDto } from '../dto/task/create-task.dto';
import { UpdateTaskDto } from '../dto/task/update-task.dto';
import { TaskFeedback } from '../entities/task-feedback.entity';

@Injectable()
export class TaskService {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly dataSource: DataSource,
    ) { }

    // Lấy danh sách công việc
    async findAll(): Promise<Task[]> {
        return this.taskRepository.findAll();
    }

    // Lấy chi tiết công việc
    async findById(id: string): Promise<Task> {
        const task = await this.taskRepository.findById(id);

        if (!task) {
            throw new NotFoundException(
                `Không tìm thấy công việc với id ${id}`,
            );
        }

        return task;
    }

    // Tìm công việc theo user đang đăng nhập (dựa trên workerId)
    async findMyTasks(userId: string) {
        return this.taskRepository.findMyTasks(userId);
    }

    // Tạo công việc
    async create(data: CreateTaskDto): Promise<Task> {
        if (!data.code?.trim()) {
            throw new BadRequestException(
                'Mã công việc không được để trống',
            );
        }

        if (!data.title?.trim()) {
            throw new BadRequestException(
                'Tên công việc không được để trống',
            );
        }

        if (
            data.workerId !== undefined &&
            !data.workerId.trim()
        ) {
            throw new BadRequestException(
                'ID người phụ trách không hợp lệ',
            );
        }

        this.validateDates(data.startDate, data.dueDate);

        return this.dataSource.transaction(async (manager) => {
            // 1. Kiểm tra mã công việc
            const existingTask = await manager.findOne(Task, {
                where: {
                    code: data.code.trim(),
                    deletedAt: IsNull(),
                },
            });

            if (existingTask) {
                throw new ConflictException(
                    'Mã công việc đã tồn tại',
                );
            }

            // 2. Kiểm tra người phụ trách nếu có chọn
            let worker: Worker | null = null;

            if (data.workerId !== undefined) {
                worker = await manager.findOne(Worker, {
                    where: {
                        id: data.workerId,
                        status: 'ACTIVE',
                        deletedAt: IsNull(),
                    },
                });

                if (!worker) {
                    throw new NotFoundException(
                        'Không tìm thấy người lao động hoặc họ không hoạt động',
                    );
                }
            }

            // 3. Tạo công việc
            const savedTask = await this.taskRepository.create(
                {
                    code: data.code.trim(),
                    companyId: data.companyId ?? null,
                    title: data.title.trim(),
                    serviceTypeId: data.serviceTypeId ?? null,
                    description: data.description ?? null,
                    skillId:
                        data.skillId && data.skillId > 0
                            ? data.skillId
                            : null,
                    location: data.location ?? null,
                    startDate: data.startDate ?? null,
                    dueDate: data.dueDate ?? null,
                    priority: data.priority ?? 'NORMAL',
                    status: worker ? 'PENDING' : 'UNASSIGNED',
                },
                manager,
            );

            // 4. Tạo phân công nếu có người phụ trách
            if (worker) {
                const assignment = manager.create(
                    TaskAssignment,
                    {
                        taskId: savedTask.id,
                        workerId: worker.id,
                        assignedBy: null,
                        endedAt: null,
                        endReason: null,
                    },
                );

                await manager.save(TaskAssignment, assignment);
            }

            // 5. Ghi lịch sử
            const history = manager.create(TaskHistory, {
                taskId: savedTask.id,
                actorUserId: null,
                action: worker
                    ? 'CREATED_AND_ASSIGNED'
                    : 'CREATED',
            });

            await manager.save(TaskHistory, history);

            return savedTask;
        });
    }

    // Cập nhật công việc và người phụ trách
    async update(
        id: string,
        data: UpdateTaskDto,
    ): Promise<Task> {
        return this.dataSource.transaction(async (manager) => {
            // 1. Kiểm tra công việc
            const task = await manager.findOne(Task, {
                where: {
                    id,
                    deletedAt: IsNull(),
                },
            });

            if (!task) {
                throw new NotFoundException(
                    `Không tìm thấy công việc với id ${id}`,
                );
            }

            // 2. Kiểm tra tên công việc
            if (
                data.title !== undefined &&
                !data.title.trim()
            ) {
                throw new BadRequestException(
                    'Tên công việc không được để trống',
                );
            }

            // 3. Kiểm tra ngày
            const startDate =
                data.startDate !== undefined
                    ? data.startDate
                    : task.startDate;

            const dueDate =
                data.dueDate !== undefined
                    ? data.dueDate
                    : task.dueDate;

            this.validateDates(startDate, dueDate);

            // 4. Tách workerId khỏi dữ liệu công việc
            const { workerId, ...taskData } = data;

            // Không cho phép workerId null hoặc chuỗi rỗng
            if (
                workerId !== undefined &&
                (typeof workerId !== 'string' ||
                    !workerId.trim())
            ) {
                throw new BadRequestException(
                    'ID người phụ trách không hợp lệ',
                );
            }

            // 5. Cập nhật thông tin bảng tasks
            Object.assign(task, taskData);

            await manager.save(Task, task);

            // 6. Xử lý phân công nếu request có workerId
            if (workerId !== undefined) {
                const assignmentRepository =
                    manager.getRepository(TaskAssignment);

                // Tìm người đang được giao
                const currentAssignment =
                    await assignmentRepository.findOne({
                        where: {
                            taskId: id,
                            endedAt: IsNull(),
                        },
                    });

                // Kiểm tra người phụ trách mới
                const worker = await manager.findOne(Worker, {
                    where: {
                        id: workerId,
                        status: 'ACTIVE',
                        deletedAt: IsNull(),
                    },
                });

                if (!worker) {
                    throw new NotFoundException(
                        'Không tìm thấy người lao động hoặc họ không hoạt động',
                    );
                }

                // Chỉ phân công lại khi người phụ trách thay đổi
                if (
                    currentAssignment?.workerId !== workerId
                ) {
                    // Kết thúc phân công cũ
                    if (currentAssignment) {
                        currentAssignment.endedAt = new Date();
                        currentAssignment.endReason =
                            'Được thay thế bằng người phụ trách khác';

                        await assignmentRepository.save(
                            currentAssignment,
                        );
                    }

                    // Tạo phân công mới
                    const newAssignment =
                        assignmentRepository.create({
                            taskId: id,
                            workerId: worker.id,
                            assignedBy: null,
                            endedAt: null,
                            endReason: null,
                        });

                    await assignmentRepository.save(
                        newAssignment,
                    );

                    // Chuyển sang trạng thái chờ xác nhận
                    task.status = 'PENDING';

                    await manager.save(Task, task);

                    // Ghi lịch sử
                    const history = manager.create(
                        TaskHistory,
                        {
                            taskId: id,
                            actorUserId: null,
                            action: currentAssignment
                                ? 'WORKER_REASSIGNED'
                                : 'WORKER_ASSIGNED',
                        },
                    );

                    await manager.save(
                        TaskHistory,
                        history,
                    );
                }
            }

            // 7. Lấy lại dữ liệu công việc
            const updatedTask = await manager.findOne(Task, {
                where: {
                    id,
                    deletedAt: IsNull(),
                },
                relations: {
                    company: true,
                    skill: true,
                },
            });

            if (!updatedTask) {
                throw new NotFoundException(
                    'Không tìm thấy công việc sau khi cập nhật',
                );
            }

            return updatedTask;
        });
    }

    // Xóa công việc
    async delete(id: string): Promise<{ message: string }> {
        return this.dataSource.transaction(async (manager) => {
            // Kiểm tra công việc có tồn tại không
            const task = await manager.findOne(Task, {
                where: { id },
            });

            if (!task) {
                throw new NotFoundException(
                    `Không tìm thấy công việc với ID ${id}`,
                );
            }

            // 1. Xóa phản hồi liên quan
            await manager.delete(TaskFeedback, {
                taskId: id,
            });

            // 2. Xóa lịch sử hoạt động
            await manager.delete(TaskHistory, {
                taskId: id,
            });

            // 3. Xóa lịch sử phân công
            await manager.delete(TaskAssignment, {
                taskId: id,
            });

            // 4. Xóa công việc
            await manager.delete(Task, {
                id,
            });

            return {
                message: 'Xóa công việc thành công',
            };
        });
    }

    // Kiểm tra ngày bắt đầu và ngày kết thúc
    private validateDates(
        startDate?: string | null,
        dueDate?: string | null,
    ): void {
        if (
            startDate &&
            dueDate &&
            dueDate < startDate
        ) {
            throw new BadRequestException(
                'Ngày kết thúc không được trước ngày bắt đầu',
            );
        }
    }

    // Cập nhật trạng thái công việc
    async updateStatus(
        id: string,
        status: string,
    ): Promise<Task> {
        const updatedTask = await this.taskRepository.updateStatus(
            id,
            status,
        );

        if (!updatedTask) {
            throw new NotFoundException(
                `Không tìm thấy công việc với id ${id}`,
            );
        }

        return updatedTask;
    }
}
