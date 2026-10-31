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
const task_repository_1 = require("../repositories/task.repository");
let TaskService = class TaskService {
    taskRepository;
    constructor(taskRepository) {
        this.taskRepository = taskRepository;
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
    async create(data) {
        if (!data.code?.trim()) {
            throw new common_1.BadRequestException('Mã công việc không được để trống');
        }
        if (!data.title?.trim()) {
            throw new common_1.BadRequestException('Tên công việc không được để trống');
        }
        if (!data.companyId) {
            throw new common_1.BadRequestException('Vui lòng chọn doanh nghiệp');
        }
        const existingTask = await this.taskRepository.findByCode(data.code);
        if (existingTask) {
            throw new common_1.ConflictException('Mã công việc đã tồn tại');
        }
        this.validateDates(data.startDate, data.dueDate);
        return this.taskRepository.create({
            code: data.code.trim(),
            title: data.title.trim(),
            description: data.description ?? null,
            companyId: data.companyId,
            skillId: data.skillId ?? null,
            location: data.location ?? null,
            startDate: data.startDate ?? null,
            dueDate: data.dueDate ?? null,
            priority: data.priority ?? 'NORMAL',
            status: 'UNASSIGNED',
        });
    }
    async update(id, data) {
        const task = await this.findById(id);
        const updateData = data;
        if (updateData.title !== undefined &&
            !updateData.title.trim()) {
            throw new common_1.BadRequestException('Tên công việc không được để trống');
        }
        const startDate = updateData.startDate !== undefined
            ? updateData.startDate
            : task.startDate;
        const dueDate = updateData.dueDate !== undefined
            ? updateData.dueDate
            : task.dueDate;
        this.validateDates(startDate, dueDate);
        const updatedTask = await this.taskRepository.update(id, updateData);
        if (!updatedTask) {
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        }
        return updatedTask;
    }
    async delete(id) {
        const task = await this.findById(id);
        const deleted = await this.taskRepository.softDelete(task.id);
        if (!deleted) {
            throw new common_1.NotFoundException('Không tìm thấy công việc');
        }
        return {
            message: 'Xóa công việc thành công',
        };
    }
    validateDates(startDate, dueDate) {
        if (startDate && dueDate && dueDate < startDate) {
            throw new common_1.BadRequestException('Ngày kết thúc không được trước ngày bắt đầu');
        }
    }
};
exports.TaskService = TaskService;
exports.TaskService = TaskService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [task_repository_1.TaskRepository])
], TaskService);
//# sourceMappingURL=task.service.js.map