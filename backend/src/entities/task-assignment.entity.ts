import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  FindOperator,
} from 'typeorm';

import { Task } from '../entities/task.entity';
import { Worker } from '../entities/worker.entity';
import { User } from '../entities/user.entity';

@Entity('task_assignments')
export class TaskAssignment {
  findOne(arg0: { where: { taskId: string; endedAt: FindOperator<any>; }; relations: { worker: { user: boolean; }; }; }) {
      throw new Error('Method not implemented.');
  }
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ name: 'task_id', type: 'bigint' })
  taskId: string;

  @ManyToOne(() => Task)
  @JoinColumn({ name: 'task_id' })
  task: Task;

  @Column({ name: 'worker_id', type: 'bigint' })
  workerId: string;

  @ManyToOne(() => Worker)
  @JoinColumn({ name: 'worker_id' })
  worker: Worker;

  @Column({ name: 'assigned_by', type: 'bigint', nullable: true })
  assignedBy: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_by' })
  assignedByUser: User | null;

  @CreateDateColumn({
    name: 'assigned_at',
    type: 'timestamptz',
  })
  assignedAt: Date;

  @Column({
    name: 'ended_at',
    type: 'timestamptz',
    nullable: true,
  })
  endedAt: Date | null;

  @Column({
    name: 'end_reason',
    type: 'text',
    nullable: true,
  })
  endReason: string | null;
}