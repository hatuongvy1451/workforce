import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  JoinTable,
  ManyToMany,
} from 'typeorm';

import { User } from '../entities/user.entity';
import { Skill } from './skill.entity';

@Entity('workers')
export class Worker {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'text', unique: true })
  code: string;

  @Column({ name: 'user_id', type: 'bigint', unique: true, nullable: true })
  userId: string | null;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ name: 'full_name', type: 'text' })
  fullName: string;

  @Column({ type: 'text' })
  phone: string;

  @Column({ type: 'text', nullable: true })
  area: string | null;

  @Column({
    type: 'text',
    default: 'ACTIVE',
  })
  status: 'ACTIVE' | 'SUSPENDED';

  @Column({
    name: 'deleted_at',
    type: 'timestamptz',
    nullable: true,
  })
  deletedAt: Date | null;

  @ManyToMany(() => Skill, (skill) => skill.workers)
  @JoinTable({
    name: 'worker_skills',
    joinColumn: {
      name: 'worker_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'skill_id',
      referencedColumnName: 'id',
    },
  })
  skills: Skill[];
}