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
const task_entity_1 = require("../entities/task.entity");
const typeorm_1 = require("@nestjs/typeorm");
const Repository_1 = require("typeorm/repository/Repository");
const typeorm_2 = require("typeorm");
let TaskRepository = class TaskRepository {
    taskRepository;
    constructor(taskRepository) {
        this.taskRepository = taskRepository;
    }
    async findAll() {
        return this.taskRepository.find({
            where: { deletedAt: (0, typeorm_2.IsNull)() },
            relations: { company: true, skill: true },
            order: { id: 'DESC' },
        });
    }
    async findById(id) {
        return this.taskRepository.findOne({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() },
            relations: { company: true, skill: true },
        });
    }
    async findByCode(code) {
        return this.taskRepository.findOne({
            where: { code, deletedAt: (0, typeorm_2.IsNull)() },
            relations: { company: true, skill: true },
        });
    }
    async create(data) {
        const task = this.taskRepository.create(data);
        return this.taskRepository.save(task);
    }
    async update(id, data) {
        const task = await this.findById(id);
        if (!task) {
            throw new Error(`Task with id ${id} not found`);
        }
        Object.assign(task, data);
        return this.taskRepository.save(task);
    }
    async softDelete(id) {
        const task = await this.findById(id);
        if (!task) {
            throw new Error(`Task with id ${id} not found`);
        }
        task.deletedAt = new Date();
        await this.taskRepository.save(task);
        return true;
    }
    async existsByCode(code) {
        const count = await this.taskRepository.count({
            where: { code, deletedAt: (0, typeorm_2.IsNull)() },
        });
        return count > 0;
    }
};
exports.TaskRepository = TaskRepository;
exports.TaskRepository = TaskRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __metadata("design:paramtypes", [Repository_1.Repository])
], TaskRepository);
//# sourceMappingURL=task.repository.js.map