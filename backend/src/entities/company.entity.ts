import { Column, Entity, PrimaryGeneratedColumn, OneToMany, } from 'typeorm';

import { Task } from '../entities/task.entity';

@Entity('companies')
export class Company {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ type: 'text', unique: true })
    code: string;

    @Column({ type: 'text' })
    name: string;

    @Column({ name: 'tax_code', type: 'text', unique: true, nullable: true })
    taxCode: string | null;

    @Column({ name: 'contact_name', type: 'text', nullable: true })
    contactName: string | null;

    @Column({ type: 'text', nullable: true })
    email: string | null;

    @Column({ type: 'text', nullable: true })
    phone: string | null;

    @Column({ name: 'owner_user_id', type: 'bigint', nullable: true })
    ownerUserId: string | null;

    @Column({ type: 'text', default: 'ACTIVE' })
    status: string;

    @Column({
        name: 'deleted_at',
        type: 'timestamptz',
        nullable: true,
    })
    deletedAt: Date | null;

    @OneToMany(() => Task, (task) => task.company)
    tasks: Task[];
}
