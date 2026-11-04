import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ExpenseTransaction } from '../entities/expense-transaction.entity';

import { ExpenseTransactionRepository } from '../repositories/expense-transaction.repository';

import { ExpenseTransactionController } from '../controllers/expense-transaction.controller';

import { ExpenseTransactionService } from '../services/expense-transaction.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            ExpenseTransaction,
        ]),
    ],
    controllers: [
        ExpenseTransactionController,
    ],
    providers: [
        ExpenseTransactionService,
        ExpenseTransactionRepository,
    ],
    exports: [
        ExpenseTransactionService,
    ],
})
export class ExpenseTransactionModule { }