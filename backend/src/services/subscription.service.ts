import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { SubscriptionRepository } from '../repositories/subscription.repository';

import { Subscription } from '../entities/subscription.entity';

@Injectable()
export class SubscriptionService {
    constructor(
        private readonly subscriptionRepository: SubscriptionRepository,
    ) { }

    async findAll() {
        return this.subscriptionRepository.findAll();
    }

    async findById(id: string) {
        const subscription =
            await this.subscriptionRepository.findById(id);

        if (!subscription) {
            throw new NotFoundException(
                'Không tìm thấy đăng ký dịch vụ',
            );
        }

        return subscription;
    }

    async findByCompanyId(companyId: string) {
        return this.subscriptionRepository.findByCompanyId(
            companyId,
        );
    }

    async findByStatus(status: Subscription['status']) {
        const validStatuses = [
            'ACTIVE',
            'INACTIVE',
            'CANCELLED',
            'EXPIRED',
        ];

        if (!validStatuses.includes(status)) {
            throw new NotFoundException(
                'Trạng thái đăng ký không hợp lệ',
            );
        }

        return this.subscriptionRepository.findByStatus(status);
    }
}