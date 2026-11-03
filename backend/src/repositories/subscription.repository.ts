import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Subscription } from '../entities/subscription.entity';

@Injectable()
export class SubscriptionRepository {
    constructor(
        @InjectRepository(Subscription)
        private readonly repository: Repository<Subscription>,
    ) { }

    async findAll(): Promise<Subscription[]> {
        return this.repository.find({
            relations: {
                company: true,
                plan: true,
            },
            order: {
                id: 'ASC',
            },
        });
    }

    async findById(id: string): Promise<Subscription | null> {
        return this.repository.findOne({
            where: { id },
            relations: {
                company: true,
                plan: true,
                invoices: true,
            },
        });
    }

    async findByCompanyId(
        companyId: string,
    ): Promise<Subscription[]> {
        return this.repository.find({
            where: { companyId },
            relations: {
                company: true,
                plan: true,
            },
            order: {
                id: 'DESC',
            },
        });
    }

    async findByStatus(
        status: Subscription['status'],
    ): Promise<Subscription[]> {
        return this.repository.find({
            where: { status },
            relations: {
                company: true,
                plan: true,
            },
            order: {
                id: 'DESC',
            },
        });
    }
}