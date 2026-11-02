import { Repository } from 'typeorm';
import { ServiceType } from '../entities/service-type.entity';
export declare class ServiceTypeRepository {
    private readonly repository;
    constructor(repository: Repository<ServiceType>);
    findAll(): Promise<ServiceType[]>;
    findById(id: number): Promise<ServiceType | null>;
}
