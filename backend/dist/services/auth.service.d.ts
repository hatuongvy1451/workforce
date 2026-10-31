import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '../dto/auth/login.dto';
import { UserService } from './user.service';
import { Role } from '../common/enums/role.enum';
import { RegisterDto } from '../dto/auth/register.dto';
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    constructor(users: UserService, jwt: JwtService);
    register(dto: RegisterDto): Promise<{
        id: string;
        email: string;
        role: Role;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            role: Role;
        };
    }>;
}
