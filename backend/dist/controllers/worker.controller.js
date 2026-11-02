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
exports.WorkerController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const worker_service_1 = require("../services/worker.service");
const create_worker_dto_1 = require("../dto/worker/create-worker.dto");
const update_worker_dto_1 = require("../dto/worker/update-worker.dto");
let WorkerController = class WorkerController {
    workerService;
    constructor(workerService) {
        this.workerService = workerService;
    }
    findAll() {
        return this.workerService.findAll();
    }
    async findByUserId(userId) {
        const worker = await this.workerService.findByUserId(userId);
        if (!worker) {
            throw new common_1.NotFoundException('Không tìm thấy người lao động tương ứng với userId');
        }
        return worker;
    }
    findById(id) {
        return this.workerService.findById(id);
    }
    create(data) {
        return this.workerService.create(data);
    }
    update(id, data) {
        return this.workerService.update(id, data);
    }
    delete(id) {
        return this.workerService.delete(id);
    }
};
exports.WorkerController = WorkerController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Lấy danh sách người lao động',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy danh sách thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Chưa đăng nhập hoặc token không hợp lệ',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WorkerController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-user/:userId'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lấy thông tin người lao động theo userId',
        description: 'Lấy thông tin worker, tài khoản liên kết và danh sách chuyên môn theo ID tài khoản.',
    }),
    (0, swagger_1.ApiParam)({
        name: 'userId',
        description: 'ID tài khoản người lao động',
        example: '3',
    }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Lấy thông tin người lao động thành công.',
    }),
    (0, swagger_1.ApiNotFoundResponse)({
        description: 'Không tìm thấy người lao động tương ứng với userId.',
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({
        description: 'Chưa đăng nhập hoặc token không hợp lệ.',
    }),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WorkerController.prototype, "findByUserId", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lấy thông tin người lao động theo ID',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID người lao động',
        example: '1',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy thông tin thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy người lao động',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkerController.prototype, "findById", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Thêm người lao động mới',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Thêm người lao động thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    }),
    (0, swagger_1.ApiResponse)({
        status: 409,
        description: 'Mã hoặc số điện thoại đã tồn tại',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_worker_dto_1.CreateWorkerDto]),
    __metadata("design:returntype", void 0)
], WorkerController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Cập nhật thông tin người lao động',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID người lao động',
        example: '1',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Cập nhật thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy người lao động',
    }),
    (0, swagger_1.ApiResponse)({
        status: 409,
        description: 'Số điện thoại đã được sử dụng',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_worker_dto_1.UpdateWorkerDto]),
    __metadata("design:returntype", void 0)
], WorkerController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Xóa người lao động (xóa mềm)',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID người lao động',
        example: '1',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Xóa người lao động thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy người lao động',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkerController.prototype, "delete", null);
exports.WorkerController = WorkerController = __decorate([
    (0, swagger_1.ApiTags)('Workers - Quản lý người lao động'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('workers'),
    __metadata("design:paramtypes", [worker_service_1.WorkerService])
], WorkerController);
//# sourceMappingURL=worker.controller.js.map