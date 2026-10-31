import { TaskRepository } from "../repositories/task.repository";
import { Task } from "../entities/task.entity";
import { CreateTaskDto } from "../dto/task/create-task.dto";
import { UpdateTaskDto } from "../dto/task/update-task.dto";
export declare class TaskService {
    private readonly taskRepository;
    constructor(taskRepository: TaskRepository);
    findAll(): Promise<Task[]>;
    findById(id: string): Promise<Task>;
    create(data: CreateTaskDto): Promise<Task>;
    update(id: string, data: UpdateTaskDto): Promise<Task>;
    delete(id: string): Promise<{
        message: string;
    }>;
    private validateDates;
}
