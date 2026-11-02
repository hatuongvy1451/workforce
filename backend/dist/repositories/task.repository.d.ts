import { Repository, EntityManager } from 'typeorm';
import { Task } from '../entities/task.entity';
import { TaskAssignment } from '../entities/task-assignment.entity';
export declare class TaskRepository {
    private readonly taskRepository;
    private readonly taskAssignmentRepository;
    constructor(taskRepository: Repository<Task>, taskAssignmentRepository: Repository<TaskAssignment>);
    findAll(): Promise<Task[]>;
    findById(id: string): Promise<Task | null>;
    findByCode(code: string): Promise<Task | null>;
    findMyTasks(userId: string): Promise<Task[]>;
    create(data: Partial<Task>, manager?: EntityManager): Promise<Task>;
    update(id: string, data: Partial<Task>, manager?: EntityManager): Promise<Task | null>;
    delete(id: string, manager: EntityManager): Promise<boolean>;
    existsByCode(code: string): Promise<boolean>;
    updateStatus(id: string, status: string, reason?: string): Promise<Task | null>;
}
