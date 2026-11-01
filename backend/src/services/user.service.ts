import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UserRepository } from "../repositories/user.repository";
import { Role } from "../common/enums/role.enum";
import { compare, hash } from "bcrypt";
import { User } from "../entities/user.entity";
import { ChangePasswordDto } from "../dto/auth/change-password.dto";

@Injectable()
export class UserService {
    constructor(private readonly userRepository: UserRepository) { }

    findByEmail(email: string) {
        return this.userRepository.findByEmail(email);
    }

    findById(id: string) {
        return this.userRepository.findById(id);
    }

    async create(input: { email: string; password: string; role: Role }) {
        const email = this.normalize(input.email);

        if (await this.userRepository.findByEmail(email)) {
            throw new ConflictException('Email đã tồn tại');
        }

        const user = await this.userRepository.save({
            email,
            passwordHash: await hash(input.password, 12),
            role: input.role,
        });

        return this.toPublic(user);
    }

    verifyPassword(user: User, plain: string): Promise<boolean> {
        return compare(plain, user.passwordHash);
    }

    async changePassword(userId: string, dto: ChangePasswordDto) {
        const { currentPassword, newPassword } = dto;

        // 1. Tìm người dùng
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw new UnauthorizedException('Người dùng không tồn tại');
        }

        // 2. Kiểm tra mật khẩu hiện tại
        const isValid = await this.userRepository.verifyPassword(
            user,
            currentPassword,
        );

        if (!isValid) {
            throw new BadRequestException('Mật khẩu hiện tại không đúng');
        }

        // 3. Không cho dùng lại mật khẩu cũ
        if (currentPassword === newPassword) {
            throw new BadRequestException(
                'Mật khẩu mới phải khác mật khẩu hiện tại',
            );
        }

        // 4. Cập nhật mật khẩu mới
        await this.userRepository.updatePassword(userId, newPassword);

        return {
            message: 'Đổi mật khẩu thành công',
        };
    }

    private toPublic(user: User) {
        return {
            id: user.id,
            email: user.email,
            role: user.role,
        };
    }

    private normalize(email: string): string {
        return email.trim().toLowerCase();
    }
}