import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
} from 'typeorm';

@Entity('subscription_invoice_reminders')
export class SubscriptionInvoiceReminder {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ name: 'invoice_id', type: 'bigint' })
    invoiceId: string;

    // DUE_SOON hoặc OVERDUE
    @Column({ name: 'reminder_type', type: 'varchar', length: 30 })
    reminderType: 'DUE_SOON' | 'OVERDUE';

    @Column({ name: 'reminder_date', type: 'date' })
    reminderDate: string;

    @CreateDateColumn({ name: 'sent_at', type: 'timestamptz' })
    sentAt: Date;
}