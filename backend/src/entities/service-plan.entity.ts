import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
} from 'typeorm';

import { Subscription } from './subscription.entity';

export type ServicePlanCycle = 'MONTH' | 'QUARTER' | 'YEAR';

@Entity('service_plans')
export class ServicePlan {
    @PrimaryGeneratedColumn({ type: 'integer' })
    id: number;

    @Column({ type: 'text' })
    name: string;

    @Column({
        type: 'text',
    })
    cycle: ServicePlanCycle;

    @Column({
        type: 'numeric',
        precision: 18,
        scale: 0,
    })
    price: string;

    @OneToMany(
        () => Subscription,
        (subscription) => subscription.plan,
    )
    subscriptions: Subscription[];
}