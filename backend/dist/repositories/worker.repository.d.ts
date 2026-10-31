import { Repository } from 'typeorm';
import { Worker } from '../entities/worker.entity';
export declare class WorkerRepository {
    private readonly repository;
    constructor(repository: Repository<Worker>);
    findAll(): Promise<Worker[]>;
    findById(id: string): Promise<Worker | null>;
    findByCode(code: string): Promise<Worker | null>;
    findByPhone(phone: string): Promise<Worker | null>;
    findByUserId(userId: string): Promise<Worker | null>;
    create(data: Partial<Worker>): Promise<Worker>;
    update(id: string, data: Partial<Worker>): Promise<Worker | null>;
    softDelete(id: string): Promise<boolean>;
}
