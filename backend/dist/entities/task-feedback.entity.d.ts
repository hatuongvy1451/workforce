import { Task } from '../entities/task.entity';
import { TaskAssignment } from '../entities/task-assignment.entity';
import { User } from '../entities/user.entity';
export declare class TaskFeedback {
    id: string;
    taskId: string;
    task: Task;
    assignmentId: string;
    assignment: TaskAssignment;
    reason: string;
    content: string | null;
    status: string;
    resolutionNote: string | null;
    createdAt: Date;
    resolvedBy: string | null;
    resolvedByUser: User | null;
    resolvedAt: Date | null;
}
