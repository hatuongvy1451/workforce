import { Role } from '../common/enums/role.enum';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    role: Role;
    active: boolean;
    createdAt: Date;
}
