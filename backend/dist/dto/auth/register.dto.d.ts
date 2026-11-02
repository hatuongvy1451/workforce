import { LoginDto } from './login.dto';
import { Role } from '../../common/enums/role.enum';
export declare class RegisterDto extends LoginDto {
    role: Role;
    fullName?: string;
    phone?: string;
    area?: string;
    skillIds?: string[];
}
