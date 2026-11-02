import { DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '../dto/auth/login.dto';
import { UserService } from './user.service';
import { Role } from '../common/enums/role.enum';
import { RegisterDto } from '../dto/auth/register.dto';
import { Worker } from '../entities/worker.entity';
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    private readonly dataSource;
    constructor(users: UserService, jwt: JwtService, dataSource: DataSource);
    register(dto: RegisterDto): Promise<{
        id: string;
        email: string;
        role: Role;
    } | {
        message: string;
        user: {
            id: string;
            email: string;
            role: Role;
        };
        worker: Worker;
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
