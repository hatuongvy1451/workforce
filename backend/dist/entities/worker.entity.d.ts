import { User } from '../entities/user.entity';
import { Skill } from './skill.entity';
export declare class Worker {
    id: string;
    code: string;
    userId: string | null;
    user: User | null;
    fullName: string;
    phone: string;
    area: string | null;
    status: string;
    deletedAt: Date | null;
    skills: Skill[];
}
