import { Column, Entity, PrimaryGeneratedColumn, OneToMany, ManyToMany, } from 'typeorm';

import { Task } from '../entities/task.entity';
import { Worker } from '../entities/worker.entity';

@Entity('skills')
export class Skill {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text', unique: true })
    code: string;

    @Column({ type: 'text' })
    name: string;

    @OneToMany(() => Task, (task) => task.skill)
    tasks: Task[];

    @ManyToMany(() => Worker, (worker) => worker.skills)
    workers: Worker[];
}
