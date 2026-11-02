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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const task_entity_1 = require("../entities/task.entity");
const task_feedback_entity_1 = require("../entities/task-feedback.entity");
const task_assignment_entity_1 = require("../entities/task-assignment.entity");
let TaskRepository = class TaskRepository {
    taskRepository;
    taskAssignmentRepository;
    constructor(taskRepository, taskAssignmentRepository) {
        this.taskRepository = taskRepository;
        this.taskAssignmentRepository = taskAssignmentRepository;
    }
    async findAll() {
        return this.taskRepository.find({
            where: {
                deletedAt: (0, typeorm_2.IsNull)(),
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
    async findById(id) {
        return this.taskRepository.findOne({
            where: {
                id,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
            relations: {
                company: true,
                skill: true,
            },
        });
    }
    async findByCode(code) {
        return this.taskRepository.findOne({
            where: {
                code,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
            relations: {
                company: true,
                skill: true,
            },
        });
    }
    async findMyTasks(userId) {
        return this.taskRepository
            .createQueryBuilder('task')
            .innerJoin('task_assignments', 'assignment', 'assignment.task_id = task.id')
            .innerJoin('workers', 'worker', 'worker.id = assignment.worker_id')
            .where('worker.user_id = :userId', { userId })
            .andWhere('assignment.ended_at IS NULL')
            .andWhere('task.deleted_at IS NULL')
            .distinct(true)
            .leftJoinAndSelect('task.serviceType', 'serviceType')
            .leftJoinAndSelect('task.skill', 'skill')
            .leftJoinAndSelect('task.company', 'company')
            .leftJoinAndSelect('task.feedbacks', 'feedback', 'feedback.assignment_id = assignment.id')
            .getMany();
    }
    async create(data, manager) {
        const repository = manager
            ? manager.getRepository(task_entity_1.Task)
            : this.taskRepository;
        const task = repository.create(data);
        return repository.save(task);
    }
    async update(id, data, manager) {
        const repository = manager
            ? manager.getRepository(task_entity_1.Task)
            : this.taskRepository;
        const task = await repository.findOne({
            where: {
                id,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
        if (!task) {
            return null;
        }
        Object.assign(task, data);
        return repository.save(task);
    }
    async delete(id, manager) {
        const taskRepository = manager.getRepository(task_entity_1.Task);
        const result = await taskRepository.delete({ id });
        return (result.affected ?? 0) > 0;
    }
    async existsByCode(code) {
        const count = await this.taskRepository.count({
            where: {
                code,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
        return count > 0;
    }
    async updateStatus(id, status, reason) {
        const task = await this.taskRepository.findOne({
            where: {
                id,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
        if (!task) {
            return null;
        }
        if (status === 'REJECTED') {
            if (!reason?.trim()) {
                throw new common_1.BadRequestException('Vui lòng cung cấp lý do từ chối');
            }
            const assignment = await this.taskAssignmentRepository.findOne({
                where: {
                    taskId: id,
                    endedAt: (0, typeorm_2.IsNull)(),
                },
            });
            if (!assignment) {
                throw new common_1.BadRequestException('Công việc chưa được phân công');
            }
            await this.taskRepository.manager.transaction(async (manager) => {
                const feedbackRepository = manager.getRepository(task_feedback_entity_1.TaskFeedback);
                const existingFeedback = await feedbackRepository.findOne({
                    where: {
                        assignmentId: assignment.id,
                        status: 'OPEN',
                    },
                });
                if (existingFeedback) {
                    throw new common_1.BadRequestException('Bạn đã gửi yêu cầu từ chối công việc này và đang chờ xử lý');
                }
                task.status = 'REJECTED';
                await manager.save(task_entity_1.Task, task);
                const feedback = feedbackRepository.create({
                    taskId: id,
                    assignmentId: assignment.id,
                    reason: reason.trim(),
                    status: 'OPEN',
                });
                await feedbackRepository.save(feedback);
            });
            return task;
        }
        task.status = status;
        return this.taskRepository.save(task);
    }
};
exports.TaskRepository = TaskRepository;
exports.TaskRepository = TaskRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __param(1, (0, typeorm_1.InjectRepository)(task_assignment_entity_1.TaskAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], TaskRepository);
//# sourceMappingURL=task.repository.js.map