import { Task } from '../entities/task.entity';
export declare class Company {
    id: string;
    code: string;
    name: string;
    taxCode: string | null;
    contactName: string | null;
    email: string | null;
    phone: string | null;
    ownerUserId: string | null;
    status: string;
    deletedAt: Date | null;
    tasks: Task[];
}
