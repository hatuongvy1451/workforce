import { Column, Entity, PrimaryGeneratedColumn, OneToMany, } from 'typeorm';

import { Task } from '../entities/task.entity';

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
}
