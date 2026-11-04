import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';

import { ExpenseTransaction } from '../entities/expense-transaction.entity';

@Injectable()
export class ExpenseTransactionRepository {
    constructor(
        @InjectRepository(ExpenseTransaction)
        private readonly repository: Repository<ExpenseTransaction>,
    ) { }

    findAll(taskId?: string) {
        const query = this.repository
            .createQueryBuilder('expense')
            .leftJoinAndSelect('expense.task', 'task')
            .where('expense.deletedAt IS NULL')
            .orderBy('expense.paidAt', 'DESC')
            .addOrderBy('expense.id', 'DESC');

        if (taskId) {
            query.andWhere('expense.taskId = :taskId', {
                taskId,
            });
        }

        return query.getMany();
    }

    findById(id: string) {
        return this.repository.findOne({
            where: {
                id,
                deletedAt: IsNull(),
            },
            relations: {
                task: true,
            },
        });
    }

    create(data: Partial<ExpenseTransaction>) {
        const entity = this.repository.create(data);

        return this.repository.save(entity);
    }

    async update(
        id: string,
        data: Partial<ExpenseTransaction>,
    ) {
        await this.repository.update(id, data);

        return this.findById(id);
    }

    async softDelete(id: string) {
        await this.repository.update(id, {
            deletedAt: new Date(),
        });
    }

    findTaskById(taskId: string) {
        return this.repository.manager
            .getRepository('tasks')
            .createQueryBuilder('task')
            .where('task.id = :taskId', { taskId })
            .andWhere('task.deleted_at IS NULL')
            .getOne();
    }
}