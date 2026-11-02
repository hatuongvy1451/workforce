import { WorkerRepository } from '../repositories/worker.repository';
import { Worker } from '../entities/worker.entity';
import { CreateWorkerDto } from '../dto/worker/create-worker.dto';
import { UpdateWorkerDto } from '../dto/worker/update-worker.dto';
export declare class WorkerService {
    private readonly workerRepository;
    constructor(workerRepository: WorkerRepository);
    findAll(): Promise<Worker[]>;
    findById(id: string): Promise<Worker>;
    findByUserId(userId: string): Promise<Worker>;
    create(data: CreateWorkerDto): Promise<Worker>;
    update(id: string, data: UpdateWorkerDto): Promise<Worker>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
