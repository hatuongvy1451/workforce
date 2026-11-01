import {
    Body,
    Controller,
    Patch,
    Req,
} from '@nestjs/common';
import { Request } from 'express';

import { UserService } from '../services/user.service';
import { ChangePasswordDto } from '../dto/auth/change-password.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Users - Quản lý tài khoản người dùng')
@ApiBearerAuth()
@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
    ) { }

    @Patch('change-password')
    @ApiOperation({
        summary: 'Đổi mật khẩu',
        description: 'Cho phép người dùng đổi mật khẩu tài khoản đang đăng nhập.',
    })
    @ApiBody({
        type: ChangePasswordDto,
        description: 'Thông tin mật khẩu hiện tại và mật khẩu mới',
    })
    @ApiResponse({
        status: 200,
        description: 'Đổi mật khẩu thành công',
        schema: {
            example: {
                message: 'Đổi mật khẩu thành công',
            },
        },
    })
    @ApiResponse({
        status: 400,
        description: 'Mật khẩu hiện tại không đúng hoặc dữ liệu không hợp lệ',
    })
    @ApiResponse({
        status: 401,
        description: 'Người dùng chưa đăng nhập hoặc không tồn tại',
    })
    async changePassword(
        @Req() req: Request,
        @Body() dto: ChangePasswordDto,
    ) {
        const user = (req as Request & {
            user: { sub: string };
        }).user;

        return this.userService.changePassword(user.sub, dto);
    }
}