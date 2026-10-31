import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceType } from '../entities/service-type.entity';

@Injectable()
export class ServiceTypeRepository {
  constructor(
    @InjectRepository(ServiceType)
    private readonly repository: Repository<ServiceType>,
  ) {}

  findAll(): Promise<ServiceType[]> {
    return this.repository.find({
      where: {
        active: true,
      },
      order: {
        id: 'ASC',
      },
    });
  }

  findById(id: number): Promise<ServiceType | null> {
    return this.repository.findOne({
      where: { id },
    });
  }
}