import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

import { Company } from './company.entity';
import { ServicePlan } from './service-plan.entity';
import { SubscriptionInvoice } from './subscription-invoice.entity';

export type SubscriptionStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'CANCELLED'
  | 'EXPIRED';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'company_id', type: 'bigint' })
  companyId: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'plan_id', type: 'integer' })
  planId: number;

  @ManyToOne(() => ServicePlan)
  @JoinColumn({ name: 'plan_id' })
  plan: ServicePlan;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({
    type: 'text',
    default: 'ACTIVE',
  })
  status: SubscriptionStatus;

  @OneToMany(
    () => SubscriptionInvoice,
    (invoice) => invoice.subscription,
  )
  invoices: SubscriptionInvoice[];
}