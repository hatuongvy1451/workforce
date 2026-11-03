import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  SelectQueryBuilder,
} from 'typeorm';

import { SubscriptionInvoice } from '../entities/subscription-invoice.entity';
import { QuerySubscriptionInvoiceDto } from '../dto/subscription/query-subscription-invoice.dto';

@Injectable()
export class SubscriptionInvoiceRepository {
  constructor(
    @InjectRepository(SubscriptionInvoice)
    private readonly repository: Repository<SubscriptionInvoice>,
  ) { }

  create(data: Partial<SubscriptionInvoice>) {
    return this.repository.create(data);
  }

  save(invoice: SubscriptionInvoice) {
    return this.repository.save(invoice);
  }

  findById(id: string) {
    return this.repository.findOne({
      where: { id },
      relations: {
        company: true,
        subscription: {
          plan: true,
        },
        transactions: true,
      },
    });
  }


  private buildQuery(
    query: QuerySubscriptionInvoiceDto,
  ): SelectQueryBuilder<SubscriptionInvoice> {
    const qb = this.repository
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.company', 'company')
      .leftJoinAndSelect('invoice.subscription', 'subscription')
      .leftJoinAndSelect('subscription.plan', 'plan');

    // Tìm kiếm hóa đơn, doanh nghiệp và gói dịch vụ
    if (query.search?.trim()) {
      qb.andWhere(
        `(
      CONCAT('INV-', CAST(invoice.id AS TEXT)) ILIKE :search
      OR CAST(invoice.id AS TEXT) ILIKE :search
      OR company.name ILIKE :search
      OR company.code ILIKE :search
      OR company.tax_code ILIKE :search
      OR plan.name ILIKE :search
    )`,
        { search: `%${query.search.trim()}%` },
      );
    }

    // Trạng thái hóa đơn
    if (query.status) {
      qb.andWhere('invoice.status = :status', {
        status: query.status,
      });
    }

    // Tháng thanh toán: YYYY-MM
    if (query.billingMonth) {
      const [year, month] = query.billingMonth.split('-').map(Number);

      if (
        Number.isInteger(year) &&
        Number.isInteger(month) &&
        month >= 1 &&
        month <= 12
      ) {
        const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
        const nextMonth = new Date(Date.UTC(year, month, 1));
        const monthEndExclusive = nextMonth.toISOString().slice(0, 10);

        qb.andWhere(
          `invoice.billing_period_start < :monthEndExclusive
         AND invoice.billing_period_end >= :monthStart`,
          { monthStart, monthEndExclusive },
        );
      }
    }

    // Số tiền còn phải trả
    if (query.amountDueMin) {
      qb.andWhere('invoice.amount_due >= :amountDueMin', {
        amountDueMin: query.amountDueMin,
      });
    }

    if (query.amountDueMax) {
      qb.andWhere('invoice.amount_due <= :amountDueMax', {
        amountDueMax: query.amountDueMax,
      });
    }

    // Số tiền đã thanh toán
    if (query.amountPaidMin) {
      qb.andWhere('invoice.amount_paid >= :amountPaidMin', {
        amountPaidMin: query.amountPaidMin,
      });
    }

    if (query.amountPaidMax) {
      qb.andWhere('invoice.amount_paid <= :amountPaidMax', {
        amountPaidMax: query.amountPaidMax,
      });
    }

    // Ngày đến hạn thanh toán
    if (query.dueDateFrom) {
      qb.andWhere('invoice.due_date >= :dueDateFrom', {
        dueDateFrom: query.dueDateFrom,
      });
    }

    if (query.dueDateTo) {
      qb.andWhere('invoice.due_date <= :dueDateTo', {
        dueDateTo: query.dueDateTo,
      });
    }

    // Ngày bắt đầu kỳ dịch vụ
    if (query.periodStartFrom) {
      qb.andWhere(
        'invoice.billing_period_start >= :periodStartFrom',
        { periodStartFrom: query.periodStartFrom },
      );
    }

    if (query.periodStartTo) {
      qb.andWhere(
        'invoice.billing_period_start <= :periodStartTo',
        { periodStartTo: query.periodStartTo },
      );
    }

    // Ngày tạo hóa đơn
    if (query.createdFrom) {
      qb.andWhere('invoice.created_at >= :createdFrom', {
        createdFrom: query.createdFrom,
      });
    }

    if (query.createdTo) {
      qb.andWhere('invoice.created_at < (:createdTo::date + INTERVAL \'1 day\')', {
        createdTo: query.createdTo,
      });
    }

    return qb;
  }

  async findAll(query: QuerySubscriptionInvoiceDto) {
    const qb = this.buildQuery(query);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const [items, total] = await qb
      .orderBy('invoice.due_date', 'ASC')
      .addOrderBy('company.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Export: cùng bộ lọc nhưng không phân trang
  async findAllForExport(query: QuerySubscriptionInvoiceDto) {
    return this.buildQuery(query)
      .leftJoinAndSelect('invoice.transactions', 'transaction')
      .orderBy('company.name', 'ASC')
      .addOrderBy('invoice.billing_period_start', 'DESC')
      .getMany();
  }

  findByIdForUpdate(
    id: string,
    manager: any,
  ) {
    return manager
      .getRepository(SubscriptionInvoice)
      .createQueryBuilder('invoice')
      .setLock('pessimistic_write')
      .where('invoice.id = :id', { id })
      .getOne();
  }
}