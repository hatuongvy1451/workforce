import { Company } from './company.entity';
import { Skill } from './skill.entity';
export declare class Task {
    id: string;
    code: string;
    companyId: string;
    company: Company;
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
}
