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
exports.WorkerRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const worker_entity_1 = require("../entities/worker.entity");
let WorkerRepository = class WorkerRepository {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async findAll() {
        return this.repository.find({
            where: { deletedAt: (0, typeorm_2.IsNull)() },
            relations: { user: true, skills: true },
            order: { id: 'ASC' },
        });
    }
    async findById(id) {
        return this.repository.findOne({
            where: {
                id,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
            relations: { user: true, skills: true },
        });
    }
    async findByCode(code) {
        return this.repository.findOne({
            where: {
                code,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
            relations: { user: true },
        });
    }
    async findByPhone(phone) {
        return this.repository.findOne({
            where: {
                phone,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
        });
    }
    async findByUserId(userId) {
        return this.repository.findOne({
            where: {
                userId,
                deletedAt: (0, typeorm_2.IsNull)(),
            },
            relations: {
                user: true,
                skills: true,
            },
        });
    }
    async create(data) {
        const worker = this.repository.create(data);
        return this.repository.save(worker);
    }
    async update(id, data) {
        await this.repository.update(id, data);
        return this.findById(id);
    }
    async softDelete(id) {
        const result = await this.repository.update({ id, deletedAt: (0, typeorm_2.IsNull)() }, { deletedAt: new Date() });
        return (result.affected ?? 0) > 0;
    }
};
exports.WorkerRepository = WorkerRepository;
exports.WorkerRepository = WorkerRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(worker_entity_1.Worker)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], WorkerRepository);
//# sourceMappingURL=worker.repository.js.map