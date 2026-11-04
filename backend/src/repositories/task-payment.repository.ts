import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TaskPaymentTransaction } from '../entities/task-payment-transaction.entity';

@Injectable()
export class TaskPaymentRepository {
    constructor(
        @InjectRepository(TaskPaymentTransaction)
        private readonly repository: Repository<TaskPaymentTransaction>,
    ) { }

    findAll(taskId?: string) {
        const query = this.repository
            .createQueryBuilder('payment')
            .leftJoinAndSelect('payment.task', 'task')
            .orderBy('payment.paidAt', 'DESC')
            .addOrderBy('payment.id', 'DESC');

        if (taskId) {
            query.andWhere('payment.taskId = :taskId', { taskId });
        }

        return query.getMany();
    }

    findById(id: string) {
        return this.repository.findOne({
            where: { id },
            relations: {
                task: true,
            },
        });
    }

    create(data: Partial<TaskPaymentTransaction>) {
        const entity = this.repository.create(data);
        return this.repository.save(entity);
    }

    async update(
        id: string,
        data: Partial<TaskPaymentTransaction>,
    ) {
        await this.repository.update(id, data);
        return this.findById(id);
    }

    async delete(id: string) {
        return this.repository.delete(id);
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