import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, } from 'typeorm';
import { Company } from './company.entity';
import { Skill } from './skill.entity';
import { TaskAssignment } from './task-assignment.entity';
import { ServiceType } from './service-type.entity';
import { TaskFeedback } from './task-feedback.entity';

@Entity('tasks')
export class Task {
    @PrimaryGeneratedColumn({ type: 'bigint' })
    id: string;

    @Column({ type: 'text', unique: true })
    code: string;

    @Column({
        name: 'company_id',
        type: 'bigint',
        nullable: true,
    })
    companyId: string | null;

    @ManyToOne(() => Company, (company) => company.tasks, {
        nullable: true,
    })
    @JoinColumn({ name: 'company_id' })
    company: Company | null;

    @Column({ type: 'text' })
    title: string;

    @Column({ type: 'text', nullable: true })
    description: string | null;

    @Column({ name: 'skill_id', type: 'integer', nullable: true })
    skillId: number | null;

    @ManyToOne(() => Skill, (skill) => skill.tasks, {
        nullable: true,
    })
    @JoinColumn({ name: 'skill_id' })
    skill: Skill | null;

    @Column({ type: 'text', nullable: true })
    location: string | null;

    @Column({ name: 'start_date', type: 'date', nullable: true })
    startDate: string | null;

    @Column({ name: 'due_date', type: 'date', nullable: true })
    dueDate: string | null;

    @Column({ type: 'text', default: 'NORMAL' })
    priority: string;

    @Column({ type: 'text', default: 'UNASSIGNED' })
    status: string;

    @Column({
        name: 'deleted_at',
        type: 'timestamptz',
        nullable: true,
    })
    deletedAt: Date | null;

    @OneToMany(
        () => TaskAssignment,
        (assignment) => assignment.task,
    )
    assignments: TaskAssignment[];

    @Column({ name: 'service_type_id', type: 'integer', nullable: true })
    serviceTypeId: number | null;

    @ManyToOne(() => ServiceType, (serviceType) => serviceType.tasks, {
        nullable: true,
    })
    @JoinColumn({ name: 'service_type_id' })
    serviceType: ServiceType | null;

    @OneToMany(
        () => TaskFeedback,
        (feedback) => feedback.task,
    )
    feedbacks: TaskFeedback[];
}
