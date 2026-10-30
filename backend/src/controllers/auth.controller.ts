import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AuthService } from "../services/auth.service";
import { Controller } from "@nestjs/common/decorators/core/controller.decorator";
import { Public } from "../common/decorators/public.decorator";
import { Get, Post } from "@nestjs/common/decorators/http/request-mapping.decorator";
import { HttpCode } from "@nestjs/common/decorators/http/http-code.decorator";
import { LoginDto } from "../dto/auth/login.dto";
import { Body } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { JwtPayload } from "../common/interfaces/jwt-payload.interface";
import { RegisterDto } from "../dto/auth/register.dto";

@ApiTags('Auth - Xác thực người dùng')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Public()
    @Post('register')
    register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @ApiBearerAuth()
    @Get('me')
    me(@CurrentUser() user: JwtPayload) {
        return user;
    }
}