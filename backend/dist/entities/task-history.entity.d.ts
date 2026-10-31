import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
export declare class TaskHistory {
    id: string;
    taskId: string;
    task: Task;
    actorUserId: string | null;
    actor: User | null;
    action: string;
    createdAt: Date;
}
