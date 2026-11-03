import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SubscriptionInvoice } from '../entities/subscription-invoice.entity';
import { PaymentTransaction } from '../entities/payment-transaction.entity';
import { Subscription } from '../entities/subscription.entity';
import { Company } from '../entities/company.entity';
import { ServicePlan } from '../entities/service-plan.entity';

import { SubscriptionInvoiceRepository } from '../repositories/subscription-invoice.repository';
import { PaymentTransactionRepository } from '../repositories/payment-transaction.repository';

import { SubscriptionInvoiceService } from '../services/subscription-invoice.service';
import { SubscriptionInvoiceController } from '../controllers/subscription-invoice.controller';
import { MailModule } from './mail.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            SubscriptionInvoice,
            PaymentTransaction,
            Subscription,
            Company,
            ServicePlan,
        ]),
        MailModule,
    ],
    controllers: [SubscriptionInvoiceController],
    providers: [
        SubscriptionInvoiceService,
        SubscriptionInvoiceRepository,
        PaymentTransactionRepository,
    ],
    exports: [SubscriptionInvoiceService],
})
export class SubscriptionInvoiceModule { }