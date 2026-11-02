import { ServiceTypeService } from '../services/service-type.service';
export declare class ServiceTypeController {
    private readonly serviceTypeService;
    constructor(serviceTypeService: ServiceTypeService);
    findAll(): Promise<import("../entities/service-type.entity").ServiceType[]>;
    findById(id: number): Promise<import("../entities/service-type.entity").ServiceType>;
}
