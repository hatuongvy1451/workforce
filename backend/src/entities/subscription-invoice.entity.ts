import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { Subscription } from './subscription.entity';
import { Company } from './company.entity';
import { PaymentTransaction } from './payment-transaction.entity';

export type InvoiceStatus =
    | 'UNPAID'
    | 'PARTIAL'
    | 'PAID'
    | 'OVERDUE';

@Entity('subscription_invoices')
export class SubscriptionInvoice {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ name: 'subscription_id', type: 'bigint' })
    subscriptionId: string;

    @ManyToOne(() => Subscription)
    @JoinColumn({ name: 'subscription_id' })
    subscription: Subscription;

    @Column({ name: 'company_id', type: 'bigint' })
    companyId: string;

    @ManyToOne(() => Company)
    @JoinColumn({ name: 'company_id' })
    company: Company;

    @Column({ name: 'billing_period_start', type: 'date' })
    billingPeriodStart: string;

    @Column({ name: 'billing_period_end', type: 'date' })
    billingPeriodEnd: string;

    @Column({ name: 'amount_due', type: 'numeric', precision: 18, scale: 0 })
    amountDue: string;

    @Column({
        name: 'amount_paid',
        type: 'numeric',
        precision: 18,
        scale: 0,
        default: 0,
    })
    amountPaid: string;

    @Column({
        type: 'text',
        default: 'UNPAID',
    })
    status: InvoiceStatus;

    @Column({ name: 'due_date', type: 'date' })
    dueDate: string;

    @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
    paidAt: Date | null;

    @OneToMany(
        () => PaymentTransaction,
        (transaction) => transaction.invoice,
    )
    transactions: PaymentTransaction[];

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt: Date;
}