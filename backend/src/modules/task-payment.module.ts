import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TaskPaymentTransaction } from '../entities/task-payment-transaction.entity';
import { TaskPaymentRepository } from '../repositories/task-payment.repository';
import { TaskPaymentController } from '../controllers/task-payment.controller';
import { TaskPaymentService } from '../services/task-payment.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            TaskPaymentTransaction,
        ]),
    ],
    controllers: [TaskPaymentController],
    providers: [
        TaskPaymentService,
        TaskPaymentRepository,
    ],
    exports: [TaskPaymentService],
})
export class TaskPaymentModule { }