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
exports.WorkerService = void 0;
const common_1 = require("@nestjs/common");
const worker_repository_1 = require("../repositories/worker.repository");
let WorkerService = class WorkerService {
    workerRepository;
    constructor(workerRepository) {
        this.workerRepository = workerRepository;
    }
    async findAll() {
        return this.workerRepository.findAll();
    }
    async findById(id) {
        const worker = await this.workerRepository.findById(id);
        if (!worker) {
            throw new common_1.NotFoundException(`Không tìm thấy người lao động với ID ${id}`);
        }
        return worker;
    }
    async findByUserId(userId) {
        const worker = await this.workerRepository.findByUserId(userId);
        if (!worker) {
            throw new common_1.NotFoundException(`Không tìm thấy người lao động với userId ${userId}`);
        }
        return worker;
    }
    async create(data) {
        if (!data.code?.trim()) {
            throw new common_1.BadRequestException('Mã người lao động không được để trống');
        }
        if (!data.fullName?.trim()) {
            throw new common_1.BadRequestException('Họ tên không được để trống');
        }
        if (!data.phone?.trim()) {
            throw new common_1.BadRequestException('Số điện thoại không được để trống');
        }
        const existingCode = await this.workerRepository.findByCode(data.code.trim());
        if (existingCode) {
            throw new common_1.ConflictException('Mã người lao động đã tồn tại');
        }
        const existingPhone = await this.workerRepository.findByPhone(data.phone.trim());
        if (existingPhone) {
            throw new common_1.ConflictException('Số điện thoại đã được sử dụng');
        }
        if (data.userId) {
            const existingUser = await this.workerRepository.findByUserId(data.userId);
            if (existingUser) {
                throw new common_1.ConflictException('Tài khoản này đã được liên kết với người lao động khác');
            }
        }
        return this.workerRepository.create({
            code: data.code.trim(),
            userId: data.userId ?? null,
            fullName: data.fullName.trim(),
            phone: data.phone.trim(),
            area: data.area?.trim() || null,
            status: data.status ?? 'ACTIVE',
        });
    }
    async update(id, data) {
        await this.findById(id);
        const updateData = data;
        if (updateData.fullName !== undefined &&
            !updateData.fullName.trim()) {
            throw new common_1.BadRequestException('Họ tên không được để trống');
        }
        if (updateData.phone !== undefined &&
            updateData.phone !== '') {
            const existingPhone = await this.workerRepository.findByPhone(updateData.phone.trim());
            if (existingPhone && existingPhone.id !== id) {
                throw new common_1.ConflictException('Số điện thoại đã được sử dụng');
            }
        }
        const updatedWorker = await this.workerRepository.update(id, {
            ...updateData,
            fullName: updateData.fullName?.trim(),
            phone: updateData.phone?.trim(),
            area: updateData.area?.trim() || null,
        });
        if (!updatedWorker) {
            throw new common_1.NotFoundException('Không tìm thấy người lao động');
        }
        return updatedWorker;
    }
    async delete(id) {
        const worker = await this.findById(id);
        const deleted = await this.workerRepository.softDelete(worker.id);
        if (!deleted) {
            throw new common_1.NotFoundException('Không tìm thấy người lao động');
        }
        return {
            message: 'Xóa người lao động thành công',
        };
    }
};
exports.WorkerService = WorkerService;
exports.WorkerService = WorkerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [worker_repository_1.WorkerRepository])
], WorkerService);
//# sourceMappingURL=worker.service.js.map