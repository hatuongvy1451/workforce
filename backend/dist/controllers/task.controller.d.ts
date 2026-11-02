import { TaskService } from '../services/task.service';
import { Task } from '../entities/task.entity';
import { CreateTaskDto } from '../dto/task/create-task.dto';
import { UpdateTaskDto } from '../dto/task/update-task.dto';
import { UpdateTaskStatusDto } from '../dto/task/update-task-status.dto';
export declare class TaskController {
    private readonly taskService;
    constructor(taskService: TaskService);
    findAll(): Promise<Task[]>;
    findMyTasks(req: any): Promise<Task[]>;
    findById(id: string): Promise<Task>;
    create(data: CreateTaskDto): Promise<Task>;
    update(id: string, data: UpdateTaskDto): Promise<Task>;
    delete(id: string): Promise<{
        message: string;
    }>;
    updateStatus(id: string, data: UpdateTaskStatusDto): Promise<Task>;
}
