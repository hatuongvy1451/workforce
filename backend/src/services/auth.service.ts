import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';
import { LoginDto } from '../dto/auth/login.dto';
import { UserService } from './user.service';
import { Role } from '../common/enums/role.enum';
import { RegisterDto } from '../dto/auth/register.dto';
import { Skill } from '../entities/skill.entity';
import { Worker } from '../entities/worker.entity';
import { ChangePasswordDto } from '../dto/auth/change-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly jwt: JwtService,
    private readonly dataSource: DataSource,
  ) { }

  async register(dto: RegisterDto) {
    return this.dataSource.transaction(async (manager) => {
      // 1. Tạo tài khoản trong bảng users
      const user = await this.users.create({
        email: dto.email,
        password: dto.password,
        role: dto.role,
      });

      // 2. Nếu là chủ doanh nghiệp thì chỉ tạo users
      if (dto.role === Role.OWNER) {
        return user;
      }

      // 3. Nếu là người lao động thì kiểm tra thông tin bắt buộc
      if (!dto.fullName) {
        throw new BadRequestException(
          'Người lao động cần nhập họ tên.',
        );
      }

      if (!dto.phone) {
        throw new BadRequestException(
          'Người lao động cần nhập số điện thoại.',
        );
      }

      if (!dto.skillIds) {
        throw new BadRequestException(
          'Người lao động cần chọn chuyên môn.',
        );
      }

      const workerRepository = manager.getRepository(Worker);
      const skillRepository = manager.getRepository(Skill);

      // 4. Tìm các chuyên môn đã chọn
      const skills = await skillRepository.findBy({
        id: In(dto.skillIds),
      });

      if (skills.length !== dto.skillIds.length) {
        throw new BadRequestException('Có chuyên môn không hợp lệ');
      }

      // 5. Tạo mã người lao động
      const code = `WORKER-${Date.now()}`;

      // 6. Tạo hồ sơ người lao động
      const worker = workerRepository.create({
        code,
        userId: user.id,
        fullName: dto.fullName,
        phone: dto.phone,
        area: dto.area ?? null,
        status: 'ACTIVE',
        skills,
      });

      await workerRepository.save(worker);

      return {
        message: 'Đăng ký người lao động thành công',
        user,
        worker,
      };
    });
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