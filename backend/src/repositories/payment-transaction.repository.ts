import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PaymentTransaction } from '../entities/payment-transaction.entity';

@Injectable()
export class PaymentTransactionRepository {
    constructor(
        @InjectRepository(PaymentTransaction)
        private readonly repository: Repository<PaymentTransaction>,
    ) { }

    create(data: Partial<PaymentTransaction>) {
        return this.repository.create(data);
    }

    save(transaction: PaymentTransaction) {
        return this.repository.save(transaction);
    }

    findByInvoiceId(invoiceId: string) {
        return this.repository.find({
            where: { invoiceId },
            order: { paidAt: 'DESC' },
            relations: {
                receivedByUser: true,
            },
        });
    }
}