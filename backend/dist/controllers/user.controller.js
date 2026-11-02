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
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const user_service_1 = require("../services/user.service");
const change_password_dto_1 = require("../dto/auth/change-password.dto");
const swagger_1 = require("@nestjs/swagger");
let UserController = class UserController {
    userService;
    constructor(userService) {
        this.userService = userService;
    }
    async changePassword(req, dto) {
        const user = req.user;
        return this.userService.changePassword(user.sub, dto);
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Patch)('change-password'),
    (0, swagger_1.ApiOperation)({
        summary: 'Đổi mật khẩu',
        description: 'Cho phép người dùng đổi mật khẩu tài khoản đang đăng nhập.',
    }),
    (0, swagger_1.ApiBody)({
        type: change_password_dto_1.ChangePasswordDto,
        description: 'Thông tin mật khẩu hiện tại và mật khẩu mới',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Đổi mật khẩu thành công',
        schema: {
            example: {
                message: 'Đổi mật khẩu thành công',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Mật khẩu hiện tại không đúng hoặc dữ liệu không hợp lệ',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Người dùng chưa đăng nhập hoặc không tồn tại',
    }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, change_password_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "changePassword", null);
exports.UserController = UserController = __decorate([
    (0, swagger_1.ApiTags)('Users - Quản lý tài khoản người dùng'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('users'),
    __metadata("design:paramtypes", [user_service_1.UserService])
], UserController);
//# sourceMappingURL=user.controller.js.map