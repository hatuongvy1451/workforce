import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';

@Injectable()
export class UserRepository {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>) { }

    findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { email } });
    }

    findById(id: string): Promise<User | null> {
        return this.userRepository.findOne({ where: { id } });
    }

    save(data: Partial<User>): Promise<User> {
        return this.userRepository.save(this.userRepository.create(data));
    }

    async verifyPassword(user: User, currentPassword: string): Promise<boolean> {
        return bcrypt.compare(currentPassword, user.passwordHash);
    }

    async updatePassword(userId: string, newPassword: string): Promise<void> {
        const passwordHash = await bcrypt.hash(newPassword, 12);

        await this.userRepository.update(
            { id: userId },
            { passwordHash },
        );
    }
}