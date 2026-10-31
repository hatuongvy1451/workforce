import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Worker } from '../entities/worker.entity';
import { WorkerController } from '../controllers/worker.controller';
import { WorkerService } from '../services/worker.service';
import { WorkerRepository } from '../repositories/worker.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Worker])],
  controllers: [WorkerController],
  providers: [WorkerService, WorkerRepository],
  exports: [WorkerService],
})
export class WorkerModule {}