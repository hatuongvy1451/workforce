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
exports.CreateWorkerDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class CreateWorkerDto {
    code;
    userId;
    fullName;
    phone;
    area;
    status;
}
exports.CreateWorkerDto = CreateWorkerDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'NV001' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Mã người lao động không được để trống' }),
    __metadata("design:type", String)
], CreateWorkerDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumberString)({}, { message: 'ID tài khoản không hợp lệ' }),
    __metadata("design:type", Object)
], CreateWorkerDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Nguyễn Văn An' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Họ tên không được để trống' }),
    (0, class_validator_1.Matches)(/\S/, {
        message: 'Họ tên không được chỉ chứa khoảng trắng',
    }),
    __metadata("design:type", String)
], CreateWorkerDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '0901234567' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Số điện thoại không được để trống' }),
    (0, class_validator_1.Length)(10, 10, {
        message: 'Số điện thoại phải có đúng 10 chữ số',
    }),
    (0, class_validator_1.Matches)(/^[0-9]{10}$/, {
        message: 'Số điện thoại chỉ được chứa chữ số',
    }),
    __metadata("design:type", String)
], CreateWorkerDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Quận Bình Tân' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", Object)
], CreateWorkerDto.prototype, "area", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ACTIVE', enum: ['ACTIVE', 'SUSPENDED'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['ACTIVE', 'SUSPENDED'], {
        message: 'Trạng thái không hợp lệ',
    }),
    __metadata("design:type", String)
], CreateWorkerDto.prototype, "status", void 0);
//# sourceMappingURL=create-worker.dto.js.map