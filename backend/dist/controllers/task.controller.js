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
exports.TaskController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const task_service_1 = require("../services/task.service");
const create_task_dto_1 = require("../dto/task/create-task.dto");
const update_task_dto_1 = require("../dto/task/update-task.dto");
let TaskController = class TaskController {
    taskService;
    constructor(taskService) {
        this.taskService = taskService;
    }
    findAll() {
        return this.taskService.findAll();
    }
    findById(id) {
        return this.taskService.findById(id);
    }
    create(data) {
        return this.taskService.create(data);
    }
    update(id, data) {
        return this.taskService.update(id, data);
    }
    delete(id) {
        return this.taskService.delete(id);
    }
};
exports.TaskController = TaskController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy danh sách công việc' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy danh sách công việc thành công',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Lấy chi tiết công việc theo ID' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID công việc',
        example: '1',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy chi tiết công việc thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy công việc',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "findById", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo công việc mới' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                code: {
                    type: 'string',
                    example: 'TASK001',
                },
                companyId: {
                    type: 'string',
                    example: '1',
                },
                title: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện',
                },
                description: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện công trình',
                },
                skillId: {
                    type: 'number',
                    example: 1,
                },
                location: {
                    type: 'string',
                    example: 'TP. Hồ Chí Minh',
                },
                startDate: {
                    type: 'string',
                    example: '2026-11-01',
                },
                dueDate: {
                    type: 'string',
                    example: '2026-11-10',
                },
                priority: {
                    type: 'string',
                    example: 'HIGH',
                },
            },
            required: ['code', 'companyId', 'title'],
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Tạo công việc thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dữ liệu không hợp lệ',
    }),
    (0, swagger_1.ApiResponse)({
        status: 409,
        description: 'Mã công việc đã tồn tại',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_task_dto_1.CreateTaskDto]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Cập nhật thông tin công việc' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID công việc cần cập nhật',
        example: '1',
    }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    example: 'Lắp đặt hệ thống điện mới',
                },
                description: {
                    type: 'string',
                    example: 'Cập nhật mô tả công việc',
                },
                location: {
                    type: 'string',
                    example: 'Bình Tân, TP. Hồ Chí Minh',
                },
                priority: {
                    type: 'string',
                    example: 'HIGH',
                },
                startDate: {
                    type: 'string',
                    example: '2026-11-02',
                },
                dueDate: {
                    type: 'string',
                    example: '2026-11-12',
                },
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Cập nhật công việc thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy công việc',
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_task_dto_1.UpdateTaskDto]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Xóa công việc (xóa mềm)' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: 'ID công việc cần xóa',
        example: '1',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Xóa công việc thành công',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy công việc',
    }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TaskController.prototype, "delete", null);
exports.TaskController = TaskController = __decorate([
    (0, swagger_1.ApiTags)('Tasks - Quản lý công việc'),
    (0, common_1.Controller)('tasks'),
    __metadata("design:paramtypes", [task_service_1.TaskService])
], TaskController);
//# sourceMappingURL=task.controller.js.map