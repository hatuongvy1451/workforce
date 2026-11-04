import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';

import { QueryFailedError } from 'typeorm';

import { ExpenseTransactionRepository } from '../repositories/expense-transaction.repository';

import { CreateExpenseTransactionDto } from '../dto/expense-transaction/create-expense-transaction.dto';

import { UpdateExpenseTransactionDto } from '../dto/expense-transaction/update-expense-transaction.dto';

@Injectable()
export class ExpenseTransactionService {
    constructor(
        private readonly expenseRepository: ExpenseTransactionRepository,
    ) { }

    getExpenses(taskId?: string) {
        return this.expenseRepository.findAll(taskId);
    }

    async getExpenseById(id: string) {
        const expense = await this.expenseRepository.findById(id);

        if (!expense) {
            throw new NotFoundException(
                'Không tìm thấy khoản chi',
            );
        }

        return expense;
    }

    async createExpense(
        dto: CreateExpenseTransactionDto,
        userId?: string,
    ) {
        if (
            !Number.isFinite(Number(dto.amount)) ||
            Number(dto.amount) <= 0
        ) {
            throw new BadRequestException(
                'Số tiền chi phải lớn hơn 0',
            );
        }

        const task = await this.expenseRepository.findTaskById(
            String(dto.taskId),
        );

        if (!task) {
            throw new NotFoundException(
                'Công việc không tồn tại',
            );
        }

        try {
            return await this.expenseRepository.create({
                taskId: String(dto.taskId),
                code: dto.code.trim(),
                category: dto.category,
                title: dto.title.trim(),
                amount: String(dto.amount),
                paymentMethod: dto.paymentMethod ?? null,
                transactionCode: dto.transactionCode ?? null,
                note: dto.note ?? null,
                paidAt: dto.paidAt
                    ? new Date(dto.paidAt)
                    : new Date(),
                createdBy: userId ?? null,
            });
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                (error as any).driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Mã khoản chi đã tồn tại',
                );
            }

            throw error;
        }
    }

    async updateExpense(
        id: string,
        dto: UpdateExpenseTransactionDto,
    ) {
        await this.getExpenseById(id);

        if (
            dto.amount !== undefined &&
            (
                !Number.isFinite(Number(dto.amount)) ||
                Number(dto.amount) <= 0
            )
        ) {
            throw new BadRequestException(
                'Số tiền chi phải lớn hơn 0',
            );
        }

        if (dto.taskId !== undefined) {
            const task = await this.expenseRepository.findTaskById(
                String(dto.taskId),
            );

            if (!task) {
                throw new NotFoundException(
                    'Công việc không tồn tại',
                );
            }
        }

        try {
            return await this.expenseRepository.update(id, {
                ...(dto.taskId !== undefined && {
                    taskId: String(dto.taskId),
                }),

                ...(dto.code !== undefined && {
                    code: dto.code.trim(),
                }),

                ...(dto.category !== undefined && {
                    category: dto.category,
                }),

                ...(dto.title !== undefined && {
                    title: dto.title.trim(),
                }),

                ...(dto.amount !== undefined && {
                    amount: String(dto.amount),
                }),

                ...(dto.paymentMethod !== undefined && {
                    paymentMethod: dto.paymentMethod,
                }),

                ...(dto.transactionCode !== undefined && {
                    transactionCode: dto.transactionCode,
                }),

                ...(dto.note !== undefined && {
                    note: dto.note,
                }),

                ...(dto.paidAt !== undefined && {
                    paidAt: new Date(dto.paidAt),
                }),
            });
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                (error as any).driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Mã khoản chi đã tồn tại',
                );
            }

            throw error;
        }
    }

    async deleteExpense(id: string) {
        await this.getExpenseById(id);

        await this.expenseRepository.softDelete(id);

        return {
            message: 'Xóa khoản chi thành công',
        };
    }
}