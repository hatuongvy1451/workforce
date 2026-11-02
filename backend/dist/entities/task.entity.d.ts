import { Company } from './company.entity';
import { Skill } from './skill.entity';
import { TaskAssignment } from './task-assignment.entity';
import { ServiceType } from './service-type.entity';
import { TaskFeedback } from './task-feedback.entity';
export declare class Task {
    id: string;
    code: string;
    companyId: string | null;
    company: Company | null;
    title: string;
    description: string | null;
    skillId: number | null;
    skill: Skill | null;
    location: string | null;
    startDate: string | null;
    dueDate: string | null;
    priority: string;
    status: string;
    deletedAt: Date | null;
    assignments: TaskAssignment[];
    serviceTypeId: number | null;
    serviceType: ServiceType | null;
    feedbacks: TaskFeedback[];
}
