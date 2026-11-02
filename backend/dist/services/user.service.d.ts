import { UserRepository } from "../repositories/user.repository";
import { Role } from "../common/enums/role.enum";
import { User } from "../entities/user.entity";
import { ChangePasswordDto } from "../dto/auth/change-password.dto";
export declare class UserService {
    private readonly userRepository;
    constructor(userRepository: UserRepository);
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    create(input: {
        email: string;
        password: string;
        role: Role;
    }): Promise<{
        id: string;
        email: string;
        role: Role;
    }>;
    verifyPassword(user: User, plain: string): Promise<boolean>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    private toPublic;
    private normalize;
}
