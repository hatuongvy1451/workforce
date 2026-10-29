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
exports.LoginDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class LoginDto {
    email;
    password;
}
exports.LoginDto = LoginDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Email của người dùng', example: 'admin@gmail.com' }),
    (0, class_transformer_1.Transform)(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)),
    (0, class_validator_1.IsNotEmpty)({ message: 'Email là bắt buộc' }),
    (0, class_validator_1.IsEmail)({}, { message: 'Email phải là một địa chỉ email hợp lệ' }),
    (0, class_validator_1.MaxLength)(254, { message: 'Email quá dài' }),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Mật khẩu của người dùng', example: 'admin123' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Mật khẩu là bắt buộc' }),
    (0, class_validator_1.IsString)({ message: 'Mật khẩu phải là một chuỗi' }),
    (0, class_validator_1.MinLength)(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' }),
    (0, class_validator_1.MaxLength)(72, { message: 'Mật khẩu tối đa 72 ký tự' }),
    (0, class_validator_1.Matches)(/^\S+$/, { message: 'Mật khẩu không được chứa khoảng trắng' }),
    (0, class_validator_1.Matches)(/[A-Z]/, { message: 'Mật khẩu phải có ít nhất 1 chữ cái viết hoa' }),
    (0, class_validator_1.Matches)(/[a-z]/, { message: 'Mật khẩu phải có ít nhất 1 chữ cái viết thường' }),
    (0, class_validator_1.Matches)(/\d/, { message: 'Mật khẩu phải có ít nhất 1 chữ số' }),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
//# sourceMappingURL=login.dto.js.map