import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
export declare class UserRepository {
    private readonly userRepository;
    constructor(userRepository: Repository<User>);
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    save(data: Partial<User>): Promise<User>;
    verifyPassword(user: User, currentPassword: string): Promise<boolean>;
    updatePassword(userId: string, newPassword: string): Promise<void>;
}
