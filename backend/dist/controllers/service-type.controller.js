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
exports.ServiceTypeController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const service_type_service_1 = require("../services/service-type.service");
let ServiceTypeController = class ServiceTypeController {
    serviceTypeService;
    constructor(serviceTypeService) {
        this.serviceTypeService = serviceTypeService;
    }
    findAll() {
        return this.serviceTypeService.findAll();
    }
    async findById(id) {
        const serviceType = await this.serviceTypeService.findById(id);
        if (!serviceType) {
            throw new common_1.NotFoundException('Không tìm thấy loại dịch vụ');
        }
        return serviceType;
    }
};
exports.ServiceTypeController = ServiceTypeController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Lấy danh sách loại dịch vụ',
        description: 'Lấy tất cả loại dịch vụ đang hoạt động.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy danh sách loại dịch vụ thành công.',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ServiceTypeController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({
        summary: 'Lấy thông tin loại dịch vụ theo ID',
    }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        type: Number,
        description: 'ID của loại dịch vụ',
        example: 1,
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Lấy thông tin loại dịch vụ thành công.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Không tìm thấy loại dịch vụ.',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ServiceTypeController.prototype, "findById", null);
exports.ServiceTypeController = ServiceTypeController = __decorate([
    (0, swagger_1.ApiTags)('Service Types'),
    (0, common_1.Controller)('service-types'),
    __metadata("design:paramtypes", [service_type_service_1.ServiceTypeService])
], ServiceTypeController);
//# sourceMappingURL=service-type.controller.js.map