"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const task_repository_1 = require("../repositories/task.repository");
const task_entity_1 = require("../entities/task.entity");
const worker_entity_1 = require("../entities/worker.entity");
const task_assignment_entity_1 = require("../entities/task-assignment.entity");
const task_history_entity_1 = require("../entities/task-history.entity");
const task_feedback_entity_1 = require("../entities/task-feedback.entity");
const mail_service_1 = require("../services/mail.service");
let TaskService = class TaskService {
    taskRepository;
    dataSource;
    mailService;
    constructor(taskRepository, dataSource, mailService) {
        this.taskRepository = taskRepository;
        this.dataSource = dataSource;
        this.mailService = mailService;
    }
    async findAll() {
        return this.taskRepository.findAll();
    }
    async findById(id) {
        const task = await this.taskRepository.findById(id);
        if (!task) {
            throw new common_1.NotFoundException(`Không tìm thấy công việc với id ${id}`);
        }
        return task;
    }
    async findMyTasks(userId) {
        return this.taskRepository.findMyTasks(userId);
    }
    async sendTaskAssignedEmail(email, workerName, taskCode, taskTitle, taskId) {
        console.log('========== EMAIL PHÂN CÔNG ==========');
        console.log('Task ID:', taskId);
        console.log('Task Code:', taskCode);
        console.log('Worker Name:', workerName);
        console.log('Worker Email:', email);
        if (!email) {
            console.error('KHÔNG GỬI EMAIL: Người lao động chưa có email liên kết với tài khoản User.');
            return;
        }
        const baseUrl = (process.env.FRONTEND_URL || '').replace(/\/$/, '');
        const taskUrl = `${baseUrl}/tasks`;
        try {
            await this.mailService.sendTaskAssigned(email, workerName, taskCode, taskTitle, taskUrl);
            console.log(`ĐÃ GỌI MAIL SERVICE: ${email}`);
        }
        catch (error) {
            console.error(`GỬI EMAIL THẤT BẠI (${taskCode}):`, error);
        }
        console.log('=====================================');
    }
    async create(data) {
        if (!data.code?.trim()) {
            throw new common_1.BadRequestException('Mã công việc không được để trống');
        }
        if (!data.title?.trim()) {
            throw new common_1.BadRequestException('Tên công việc không được để trống');
        }
        if (data.workerId !== undefined &&
            !data.workerId.trim()) {
            throw new common_1.BadRequestException('ID người phụ trách không hợp lệ');
        }
        this.validateDates(data.startDate, data.dueDate);
        const result = await this.dataSource.transaction(async (manager) => {
            const existingTask = await manager.findOne(task_entity_1.Task, {
                where: {
                    code: data.code.trim(),
                    deletedAt: (0, typeorm_1.IsNull)(),
                },
            });
            if (existingTask) {
                throw new common_1.ConflictException('Mã công việc đã tồn tại');
            }
            let worker = null;
            if (data.workerId !== undefined) {
                worker = await manager.findOne(worker_entity_1.Worker, {
                    where: {
                        id: data.workerId,
                        status: 'ACTIVE',
                        deletedAt: (0, typeorm_1.IsNull)(),
                    },
                    relations: {
                        user: true,
                    },
                });
                if (!worker) {
                    throw new common_1.NotFoundException('Không tìm thấy người lao động hoặc họ không hoạt động');
                }
            }
            const savedTask = await this.taskRepository.create({
                code: data.code.trim(),
                companyId: data.companyId ?? null,
                title: data.title.trim(),
                serviceTypeId: data.serviceTypeId ?? null,
                description: data.description ?? null,
                skillId: data.skillId && data.skillId > 0
                    ? data.skillId
                    : null,
                location: data.location ?? null,
                startDate: data.startDate ?? null,
                dueDate: data.dueDate ?? null,
                priority: data.priority ?? 'NORMAL',
                status: worker ? 'OPEN' : 'UNASSIGNED',
            }, manager);
            if (worker) {
                const assignment = manager.create(task_assignment_entity_1.TaskAssignment, {
                    taskId: savedTask.id,
                    workerId: worker.id,
                    assignedBy: null,
                    endedAt: null,
                    endReason: null,
                });
                await manager.save(task_assignment_entity_1.TaskAssignment, assignment);
            }
            const history = manager.create(task_history_entity_1.TaskHistory, {
                taskId: savedTask.id,
                actorUserId: null,
                action: worker
                    ? 'CREATED_AND_ASSIGNED'
                    : 'CREATED',
            });
            await manager.save(task_history_entity_1.TaskHistory, history);
            console.log('========== THÔNG TIN WORKER ==========');
            console.log('Worker ID:', worker?.id);
            console.log('Worker User ID:', worker?.userId);
            console.log('User:', worker?.user);
            console.log('User Email:', worker?.user?.email);
            console.log('======================================');
            return {
                task: savedTask,
                workerEmail: worker?.user?.email ?? null,
                workerName: worker?.fullName ?? '',
            };
        });
        await this.sendTaskAssignedEmail(result.workerEmail, result.workerName, result.task.code, result.task.title, result.task.id);
        return result.task;
    }
    async update(id, data) {
        const result = await this.dataSource.transaction(async (manager) => {
            let notification = null;
            const task = await manager.findOne(task_entity_1.Task, {
                where: {
                    id,
                    deletedAt: (0, typeorm_1.IsNull)(),
                },
            });
            if (!task) {
                throw new common_1.NotFoundException(`Không tìm thấy công việc với id ${id}`);
            }
            if (data.title !== undefined &&
                !data.title.trim()) {
                throw new common_1.BadRequestException('Tên công việc không được để trống');
            }
            const startDate = data.startDate !== undefined
                ? data.startDate
                : task.startDate;
            const dueDate = data.dueDate !== undefined
                ? data.dueDate
                : task.dueDate;
            this.validateDates(startDate, dueDate);
            const { workerId, ...taskData } = data;
            if (workerId !== undefined &&
                (typeof workerId !== 'string' ||
                    !workerId.trim())) {
                throw new common_1.BadRequestException('ID người phụ trách không hợp lệ');
            }
            Object.assign(task, taskData);
            await manager.save(task_entity_1.Task, task);
            if (workerId !== undefined) {
                const assignmentRepository = manager.getRepository(task_assignment_entity_1.TaskAssignment);
                const currentAssignment = await assignmentRepository.findOne({
                    where: {
                        taskId: id,
                        endedAt: (0, typeorm_1.IsNull)(),
                    },
                });
                if (currentAssignment?.workerId !== workerId) {
                    const worker = await manager.findOne(worker_entity_1.Worker, {
                        where: {
                            id: workerId,
                            status: 'ACTIVE',
                            deletedAt: (0, typeorm_1.IsNull)(),
                        },
                        relations: {
                            user: true,
                        },
                    });
                    if (!worker) {
                        throw new common_1.NotFoundException('Không tìm thấy người lao động hoặc họ không hoạt động');
                    }
                    if (currentAssignment) {
                        currentAssignment.endedAt = new Date();
                        currentAssignment.endReason =
                            'Được thay thế bằng người phụ trách khác';
                        await assignmentRepository.save(currentAssignment);
                    }
                    const newAssignment = assignmentRepository.create({
                        taskId: id,
                        workerId: worker.id,
                        assignedBy: null,
                        endedAt: null,
                        endReason: null,
                    });
                    await assignmentRepository.save(newAssignment);
                    task.status = 'OPEN';
                    await manager.save(task_entity_1.Task, task);
                    const history = manager.create(task_history_entity_1.TaskHistory, {
                        taskId: id,
                        actorUserId: null,
                        action: currentAssignment
                            ? 'WORKER_REASSIGNED'
                            : 'WORKER_ASSIGNED',
                    });
                    await manager.save(task_history_entity_1.TaskHistory, history);
                    notification = {
                        email: worker.user?.email ?? null,
                        workerName: worker.fullName,
                    };
                }
            }
            const updatedTask = await manager.findOne(task_entity_1.Task, {
                where: {
                    id,
                    deletedAt: (0, typeorm_1.IsNull)(),
                },
                relations: {
                    company: true,
                    skill: true,
                    serviceType: true,
                    assignments: {
                        worker: true,
                    },
                },
            });
            if (!updatedTask) {
                throw new common_1.NotFoundException('Không tìm thấy công việc sau khi cập nhật');
            }
            return {
                task: updatedTask,
                notification,
            };
        });
        if (result.notification?.email) {
            await this.sendTaskAssignedEmail(result.notification.email, result.notification.workerName, result.task.code, result.task.title, result.task.id);
        }
        return result.task;
    }
    async delete(id) {
        return this.dataSource.transaction(async (manager) => {
            const task = await manager.findOne(task_entity_1.Task, {
                where: { id },
            });
            if (!task) {
                throw new common_1.NotFoundException(`Không tìm thấy công việc với ID ${id}`);
            }
            await manager.delete(task_feedback_entity_1.TaskFeedback, {
                taskId: id,
            });
            await manager.delete(task_history_entity_1.TaskHistory, {
                taskId: id,
            });
            await manager.delete(task_assignment_entity_1.TaskAssignment, {
                taskId: id,
            });
            await manager.delete(task_entity_1.Task, {
                id,
            });
            return {
                message: 'Xóa công việc thành công',
            };
        });
    }
    validateDates(startDate, dueDate) {
        if (startDate &&
            dueDate &&
            dueDate < startDate) {
            throw new common_1.BadRequestException('Ngày kết thúc không được trước ngày bắt đầu');
        }
    }
    async updateStatus(id, status, reason) {
        const updatedTask = await this.taskRepository.updateStatus(id, status, reason?.trim() || undefined);
        if (!updatedTask) {
            throw new common_1.NotFoundException(`Không tìm thấy công việc với id ${id}`);
        }
        return updatedTask;
    }
};
exports.TaskService = TaskService;
exports.TaskService = TaskService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [task_repository_1.TaskRepository,
        typeorm_1.DataSource,
        mail_service_1.MailService])
], TaskService);
//# sourceMappingURL=task.service.js.map