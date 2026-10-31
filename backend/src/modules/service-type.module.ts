import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ServiceType } from '../entities/service-type.entity';
import { ServiceTypeController } from '../controllers/service-type.controller';
import { ServiceTypeService } from '../services/service-type.service';
import { ServiceTypeRepository } from '../repositories/service-type.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceType])],
  controllers: [ServiceTypeController],
  providers: [ServiceTypeService, ServiceTypeRepository],
  exports: [ServiceTypeService],
})
export class ServiceTypeModule {}