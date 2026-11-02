import { ServiceTypeRepository } from '../repositories/service-type.repository';
export declare class ServiceTypeService {
    private readonly serviceTypeRepository;
    constructor(serviceTypeRepository: ServiceTypeRepository);
    findAll(): Promise<import("../entities/service-type.entity").ServiceType[]>;
    findById(id: number): Promise<import("../entities/service-type.entity").ServiceType | null>;
}
