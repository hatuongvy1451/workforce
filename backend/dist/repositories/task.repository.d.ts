import { Task } from "../entities/task.entity";
import { Repository } from "typeorm/repository/Repository";
export declare class TaskRepository {
    private readonly taskRepository;
    constructor(taskRepository: Repository<Task>);
    findAll(): Promise<Task[]>;
    findById(id: string): Promise<Task | null>;
    findByCode(code: string): Promise<Task | null>;
    create(data: Partial<Task>): Promise<Task>;
    update(id: string, data: Partial<Task>): Promise<Task>;
    softDelete(id: string): Promise<boolean>;
    existsByCode(code: string): Promise<boolean>;
}
