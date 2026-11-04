import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';

export type ExpenseCategory =
    | 'MATERIAL'
    | 'LABOR'
    | 'TRANSPORT'
    | 'EQUIPMENT'
    | 'OTHER';

export type PaymentMethod =
    | 'CASH'
    | 'BANK_TRANSFER'
    | 'OTHER';

@Entity('expense_transactions')
export class ExpenseTransaction {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ name: 'task_id', type: 'bigint' })
    taskId: string;

    @ManyToOne(() => Task, { nullable: false })
    @JoinColumn({ name: 'task_id' })
    task: Task;

    @Column({ type: 'text', unique: true })
    code: string;

    @Column({ type: 'text' })
    category: ExpenseCategory;

    @Column({ type: 'text' })
    title: string;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 0,
    })
    amount: string;

    @Column({
        name: 'payment_method',
        type: 'varchar',
        length: 20,
        nullable: true,
    })
    paymentMethod: PaymentMethod | null;

    @Column({
        name: 'transaction_code',
        type: 'text',
        nullable: true,
    })
    transactionCode: string | null;

    @Column({
        type: 'text',
        nullable: true,
    })
    note: string | null;

    @Column({
        name: 'paid_at',
        type: 'timestamptz',
        default: () => 'NOW()',
    })
    paidAt: Date;

    @Column({
        name: 'created_by',
        type: 'bigint',
        nullable: true,
    })
    createdBy: string | null;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'created_by' })
    creator: User | null;

    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt: Date;

    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt: Date;

    @Column({
        name: 'deleted_at',
        type: 'timestamptz',
        nullable: true,
    })
    deletedAt: Date | null;
}