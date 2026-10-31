import { Task } from '../entities/task.entity';
import { Worker } from '../entities/worker.entity';
import { User } from '../entities/user.entity';
export declare class TaskAssignment {
    id: string;
    taskId: string;
    task: Task;
    workerId: string;
    worker: Worker;
    assignedBy: string | null;
    assignedByUser: User | null;
    assignedAt: Date;
    endedAt: Date | null;
    endReason: string | null;
}
