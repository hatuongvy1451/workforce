import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import { LoginDto } from '../dto/auth/login.dto';
import { UserService } from './user.service';
import { Role } from '../common/enums/role.enum';
import { RegisterDto } from '../dto/auth/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly jwt: JwtService,
  ) {}

  register(dto: RegisterDto) {
    // Vai trò do server quyết định, không nhận từ client
    return this.users.create({ email: dto.email, password: dto.password, role: Role.OWNER });
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    const valid = user && user.active && (await this.users.verifyPassword(user, dto.password));
    if (!user || !valid) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}