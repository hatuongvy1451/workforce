import { Request } from 'express';
import { UserService } from '../services/user.service';
import { ChangePasswordDto } from '../dto/auth/change-password.dto';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    changePassword(req: Request, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
