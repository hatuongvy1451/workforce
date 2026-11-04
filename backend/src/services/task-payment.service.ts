import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { TaskPaymentRepository } from '../repositories/task-payment.repository';
import { CreateTaskPaymentDto } from '../dto/task-payment/create-task-payment.dto';
import { UpdateTaskPaymentDto } from '../dto/task-payment/update-task-payment.dto';

@Injectable()
export class TaskPaymentService {
    constructor(
        private readonly taskPaymentRepository: TaskPaymentRepository,
    ) { }

    getTaskPayments(taskId?: string) {
        return this.taskPaymentRepository.findAll(taskId);
    }

    async getTaskPaymentById(id: string) {
        const payment = await this.taskPaymentRepository.findById(id);

        if (!payment) {
            throw new NotFoundException('Không tìm thấy giao dịch thu');
        }

        return payment;
    }

    async createTaskPayment(
        dto: CreateTaskPaymentDto,
        userId?: string,
    ) {
        if (!Number.isFinite(Number(dto.amount)) || Number(dto.amount) <= 0) {
            throw new BadRequestException('Số tiền thu phải lớn hơn 0');
        }

        const task = await this.taskPaymentRepository.findTaskById(
            String(dto.taskId),
        );

        if (!task) {
            throw new NotFoundException('Công việc không tồn tại');
        }

        return this.taskPaymentRepository.create({
            taskId: String(dto.taskId),
            amount: String(dto.amount),
            payerName: dto.payerName ?? null,
            payerReference: dto.payerReference ?? null,
            paymentMethod: dto.paymentMethod ?? null,
            transactionCode: dto.transactionCode ?? null,
            note: dto.note ?? null,
            paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
            createdBy: userId ?? null,
        });
    }

    async updateTaskPayment(
        id: string,
        dto: UpdateTaskPaymentDto,
    ) {
        await this.getTaskPaymentById(id);

        if (
            dto.amount !== undefined &&
            (!Number.isFinite(Number(dto.amount)) || Number(dto.amount) <= 0)
        ) {
            throw new BadRequestException('Số tiền thu phải lớn hơn 0');
        }

        if (dto.taskId !== undefined) {
            const task = await this.taskPaymentRepository.findTaskById(
                String(dto.taskId),
            );

            if (!task) {
                throw new NotFoundException('Công việc không tồn tại');
            }
        }

        return this.taskPaymentRepository.update(id, {
            ...(dto.taskId !== undefined && {
                taskId: String(dto.taskId),
            }),
            ...(dto.amount !== undefined && {
                amount: String(dto.amount),
            }),
            ...(dto.payerName !== undefined && {
                payerName: dto.payerName,
            }),
            ...(dto.payerReference !== undefined && {
                payerReference: dto.payerReference,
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
    }

    async deleteTaskPayment(id: string) {
        await this.getTaskPaymentById(id);

        await this.taskPaymentRepository.delete(id);

        return {
            message: 'Xóa giao dịch thu thành công',
        };
    }
}