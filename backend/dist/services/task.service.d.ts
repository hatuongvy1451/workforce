import { DataSource } from 'typeorm';
import { TaskRepository } from '../repositories/task.repository';
import { Task } from '../entities/task.entity';
import { CreateTaskDto } from '../dto/task/create-task.dto';
import { UpdateTaskDto } from '../dto/task/update-task.dto';
import { MailService } from '../services/mail.service';
export declare class TaskService {
    private readonly taskRepository;
    private readonly dataSource;
    private readonly mailService;
    constructor(taskRepository: TaskRepository, dataSource: DataSource, mailService: MailService);
    findAll(): Promise<Task[]>;
    findById(id: string): Promise<Task>;
    findMyTasks(userId: string): Promise<Task[]>;
    private sendTaskAssignedEmail;
    create(data: CreateTaskDto): Promise<Task>;
    update(id: string, data: UpdateTaskDto): Promise<Task>;
    delete(id: string): Promise<{
        message: string;
    }>;
    private validateDates;
    updateStatus(id: string, status: string, reason?: string): Promise<Task>;
}
