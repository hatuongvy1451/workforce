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
exports.RegisterDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const login_dto_1 = require("./login.dto");
const role_enum_1 = require("../../common/enums/role.enum");
class RegisterDto extends login_dto_1.LoginDto {
    role;
    fullName;
    phone;
    area;
    skillIds;
}
exports.RegisterDto = RegisterDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Vai trò tài khoản',
        enum: [role_enum_1.Role.OWNER, role_enum_1.Role.WORKER],
        example: role_enum_1.Role.OWNER,
    }),
    (0, class_validator_1.IsIn)([role_enum_1.Role.OWNER, role_enum_1.Role.WORKER], {
        message: 'Vai trò đăng ký không hợp lệ',
    }),
    __metadata("design:type", String)
], RegisterDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Họ tên người lao động',
        example: 'Nguyễn Văn An',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Họ tên không được để trống' }),
    __metadata("design:type", String)
], RegisterDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Số điện thoại gồm 10 chữ số',
        example: '0901234567',
    }),
    (0, class_validator_1.ValidateIf)((o) => o.role === role_enum_1.Role.WORKER),
    (0, class_validator_1.IsString)({ message: 'Số điện thoại phải là chuỗi' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Số điện thoại là bắt buộc' }),
    (0, class_validator_1.Matches)(/^\d{10}$/, {
        message: 'Số điện thoại phải gồm đúng 10 chữ số',
    }),
    __metadata("design:type", String)
], RegisterDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Khu vực làm việc/sinh sống',
        example: 'Bình Tân, TP.HCM',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterDto.prototype, "area", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Danh sách ID chuyên môn/kỹ năng',
        example: ['1', '2'],
        type: [String],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)({ message: 'Danh sách chuyên môn phải là một mảng' }),
    (0, class_validator_1.ArrayUnique)({ message: 'Không được chọn chuyên môn trùng lặp' }),
    __metadata("design:type", Array)
], RegisterDto.prototype, "skillIds", void 0);
//# sourceMappingURL=register.dto.js.map