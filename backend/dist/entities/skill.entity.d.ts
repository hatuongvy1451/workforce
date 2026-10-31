import { Task } from '../entities/task.entity';
import { Worker } from '../entities/worker.entity';
export declare class Skill {
    id: number;
    code: string;
    name: string;
    tasks: Task[];
    workers: Worker[];
}
