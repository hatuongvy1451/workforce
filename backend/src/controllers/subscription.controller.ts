import {
    Controller,
    Get,
    Param,
    Query,
} from '@nestjs/common';

import { SubscriptionService } from '../services/subscription.service';

import { Subscription } from '../entities/subscription.entity';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Subscriptions - Đăng ký dịch vụ')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionController {
    constructor(
        private readonly subscriptionService: SubscriptionService,
    ) { }

    // GET /subscriptions
    @Get()
    findAll() {
        return this.subscriptionService.findAll();
    }

    // GET /subscriptions?status=ACTIVE
    @Get('status')
    findByStatus(
        @Query('status') status: Subscription['status'],
    ) {
        return this.subscriptionService.findByStatus(status);
    }

    // GET /subscriptions/company/:companyId
    @Get('company/:companyId')
    findByCompanyId(
        @Param('companyId') companyId: string,
    ) {
        return this.subscriptionService.findByCompanyId(
            companyId,
        );
    }

    // GET /subscriptions/:id
    @Get(':id')
    findById(@Param('id') id: string) {
        return this.subscriptionService.findById(id);
    }
}