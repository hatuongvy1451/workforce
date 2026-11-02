import { Task } from '../entities/task.entity';
export declare class ServiceType {
    id: number;
    code: string;
    name: string;
    description: string | null;
    active: boolean;
    createdAt: Date;
    tasks: Task[];
}
