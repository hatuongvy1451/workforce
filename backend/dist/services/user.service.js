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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const user_repository_1 = require("../repositories/user.repository");
const bcrypt_1 = require("bcrypt");
let UserService = class UserService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    findByEmail(email) {
        return this.userRepository.findByEmail(email);
    }
    findById(id) {
        return this.userRepository.findById(id);
    }
    async create(input) {
        const email = this.normalize(input.email);
        if (await this.userRepository.findByEmail(email)) {
            throw new common_1.ConflictException('Email đã tồn tại');
        }
        const user = await this.userRepository.save({
            email,
            passwordHash: await (0, bcrypt_1.hash)(input.password, 12),
            role: input.role,
        });
        return this.toPublic(user);
    }
    verifyPassword(user, plain) {
        return (0, bcrypt_1.compare)(plain, user.passwordHash);
    }
    async changePassword(userId, dto) {
        const { currentPassword, newPassword } = dto;
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('Người dùng không tồn tại');
        }
        const isValid = await this.userRepository.verifyPassword(user, currentPassword);
        if (!isValid) {
            throw new common_1.BadRequestException('Mật khẩu hiện tại không đúng');
        }
        if (currentPassword === newPassword) {
            throw new common_1.BadRequestException('Mật khẩu mới phải khác mật khẩu hiện tại');
        }
        await this.userRepository.updatePassword(userId, newPassword);
        return {
            message: 'Đổi mật khẩu thành công',
        };
    }
    toPublic(user) {
        return {
            id: user.id,
            email: user.email,
            role: user.role,
        };
    }
    normalize(email) {
        return email.trim().toLowerCase();
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_repository_1.UserRepository])
], UserService);
//# sourceMappingURL=user.service.js.map