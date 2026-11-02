import { AuthService } from "../services/auth.service";
import { LoginDto } from "../dto/auth/login.dto";
import { JwtPayload } from "../common/interfaces/jwt-payload.interface";
import { RegisterDto } from "../dto/auth/register.dto";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        id: string;
        email: string;
        role: import("../common/enums/role.enum").Role;
    } | {
        message: string;
        user: {
            id: string;
            email: string;
            role: import("../common/enums/role.enum").Role;
        };
        worker: import("../entities/worker.entity").Worker;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            role: import("../common/enums/role.enum").Role;
        };
    }>;
    me(user: JwtPayload): JwtPayload;
}
