import { Injectable } from '@nestjs/common';
import { ServiceTypeRepository } from '../repositories/service-type.repository';

@Injectable()
export class ServiceTypeService {
  constructor(
    private readonly serviceTypeRepository: ServiceTypeRepository,
  ) {}

  findAll() {
    return this.serviceTypeRepository.findAll();
  }

  findById(id: number) {
    return this.serviceTypeRepository.findById(id);
  }
}