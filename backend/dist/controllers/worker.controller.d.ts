import { WorkerService } from '../services/worker.service';
import { CreateWorkerDto } from '../dto/worker/create-worker.dto';
import { UpdateWorkerDto } from '../dto/worker/update-worker.dto';
export declare class WorkerController {
    private readonly workerService;
    constructor(workerService: WorkerService);
    findAll(): Promise<import("../entities/worker.entity").Worker[]>;
    findByUserId(userId: string): Promise<import("../entities/worker.entity").Worker>;
    findById(id: string): Promise<import("../entities/worker.entity").Worker>;
    create(data: CreateWorkerDto): Promise<import("../entities/worker.entity").Worker>;
    update(id: string, data: UpdateWorkerDto): Promise<import("../entities/worker.entity").Worker>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
