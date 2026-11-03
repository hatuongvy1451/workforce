import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
} from 'typeorm';
import { SubscriptionInvoice } from './subscription-invoice.entity';
import { User } from './user.entity';

export type PaymentMethod =
    | 'CASH'
    | 'BANK_TRANSFER'
    | 'OTHER';

@Entity('payment_transactions')
export class PaymentTransaction {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ name: 'invoice_id', type: 'bigint' })
    invoiceId: string;

    @ManyToOne(
        () => SubscriptionInvoice,
        (invoice) => invoice.transactions,
    )
    @JoinColumn({ name: 'invoice_id' })
    invoice: SubscriptionInvoice;

    @Column({ type: 'numeric', precision: 18, scale: 0 })
    amount: string;

    @Column({ name: 'payer_name', type: 'text', nullable: true })
    payerName: string | null;

    @Column({
        name: 'payer_reference',
        type: 'text',
        nullable: true,
    })
    payerReference: string | null;

    @Column({
        name: 'payment_method',
        type: 'text',
        nullable: true,
    })
    paymentMethod: PaymentMethod | null;

    @Column({
        name: 'transaction_code',
        type: 'text',
        nullable: true,
    })
    transactionCode: string | null;

    @Column({ type: 'text', nullable: true })
    note: string | null;

    @Column({ name: 'received_by', type: 'bigint', nullable: true })
    receivedBy: string | null;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'received_by' })
    receivedByUser: User | null;

    @Column({ name: 'paid_at', type: 'timestamptz' })
    paidAt: Date;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt: Date;
}