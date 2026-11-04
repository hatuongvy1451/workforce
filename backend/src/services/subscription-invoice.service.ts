import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { SubscriptionInvoiceRepository } from '../repositories/subscription-invoice.repository';
import { PaymentTransactionRepository } from '../repositories/payment-transaction.repository';

import { CreateSubscriptionInvoiceDto } from '../dto/subscription/create-subscription-invoice.dto';
import { RecordPaymentDto } from '../dto/subscription/record-payment.dto';
import { QuerySubscriptionInvoiceDto } from '../dto/subscription/query-subscription-invoice.dto';

import { Subscription } from '../entities/subscription.entity';
import { SubscriptionInvoice } from '../entities/subscription-invoice.entity';
import { PaymentTransaction } from '../entities/payment-transaction.entity';
import { CreatePaymentQrDto } from '../dto/subscription/create-payment-qr.dto';
import { randomBytes } from 'crypto';
import { MailService } from './mail.service';

@Injectable()
export class SubscriptionInvoiceService {
  constructor(
    private readonly invoiceRepository: SubscriptionInvoiceRepository,
    private readonly transactionRepository: PaymentTransactionRepository,
    private readonly dataSource: DataSource,
    private readonly mailService: MailService,
  ) { }

  // Tạo khoản phí cho một kỳ subscription
  async create(
    dto: CreateSubscriptionInvoiceDto,
  ): Promise<SubscriptionInvoice> {
    return this.dataSource.transaction(async (manager) => {
      if (dto.billingPeriodStart > dto.billingPeriodEnd) {
        throw new BadRequestException(
          'Ngày bắt đầu kỳ hóa đơn không được sau ngày kết thúc',
        );
      }

      if (!Number.isSafeInteger(Number(dto.amountDue))) {
        throw new BadRequestException(
          'Tổng tiền vượt quá giới hạn số nguyên an toàn',
        );
      }

      const subscription = await manager.findOne(Subscription, {
        where: { id: dto.subscriptionId },
        relations: {
          company: true,
          plan: true,
        },
      });

      if (!subscription) {
        throw new NotFoundException('Không tìm thấy subscription');
      }

      const existing = await manager.findOne(SubscriptionInvoice, {
        where: {
          subscriptionId: dto.subscriptionId,
          billingPeriodStart: dto.billingPeriodStart,
          billingPeriodEnd: dto.billingPeriodEnd,
        },
      });

      if (existing) {
        throw new BadRequestException(
          'Khoản phí cho kỳ này đã tồn tại',
        );
      }

      const invoice = manager.create(SubscriptionInvoice, {
        subscriptionId: subscription.id,
        companyId: subscription.companyId,
        billingPeriodStart: dto.billingPeriodStart,
        billingPeriodEnd: dto.billingPeriodEnd,
        amountDue: dto.amountDue,
        amountPaid: '0',
        status: 'UNPAID',
        dueDate: dto.dueDate,
        paidAt: null,
      });

      return manager.save(SubscriptionInvoice, invoice);
    });
  }

  // Danh sách, tìm kiếm, lọc, phân trang
  findAll(query: QuerySubscriptionInvoiceDto) {
    return this.invoiceRepository.findAll(query);
  }

  // Chi tiết khoản phí
  async findById(id: string) {
    const invoice = await this.invoiceRepository.findById(id);

    if (!invoice) {
      throw new NotFoundException('Không tìm thấy khoản phí');
    }

    return invoice;
  }

  // Ghi nhận thanh toán, bao gồm trả thay
  async recordPayment(
    invoiceId: string,
    dto: RecordPaymentDto,
    receivedBy?: string,
  ) {
    if (!/^\d+$/.test(dto.amount)) {
      throw new BadRequestException(
        'Số tiền thanh toán phải là số nguyên hợp lệ',
      );
    }

    const amount = BigInt(dto.amount);

    if (amount <= 0n) {
      throw new BadRequestException(
        'Số tiền thanh toán phải lớn hơn 0',
      );
    }

    // Lưu giao dịch và cập nhật hóa đơn trong transaction
    const result = await this.dataSource.transaction(async (manager) => {
      const invoice = await manager
        .getRepository(SubscriptionInvoice)
        .createQueryBuilder('invoice')
        .setLock('pessimistic_write')
        .where('invoice.id = :invoiceId', { invoiceId })
        .getOne();

      if (!invoice) {
        throw new NotFoundException('Không tìm thấy khoản phí');
      }

      const amountDue = BigInt(invoice.amountDue);
      const amountPaid = BigInt(invoice.amountPaid);
      const newAmountPaid = amountPaid + amount;

      if (newAmountPaid > amountDue) {
        throw new BadRequestException(
          'Số tiền thanh toán vượt quá số tiền còn phải trả',
        );
      }

      const transaction = manager.create(PaymentTransaction, {
        invoiceId: invoice.id,
        amount: amount.toString(),
        payerName: dto.payerName ?? null,
        payerReference: dto.payerReference ?? null,
        paymentMethod: dto.paymentMethod ?? null,
        transactionCode: dto.transactionCode ?? null,
        note: dto.note ?? null,
        receivedBy: receivedBy ?? null,
        paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
      });

      await manager.save(PaymentTransaction, transaction);

      invoice.amountPaid = newAmountPaid.toString();

      if (newAmountPaid >= amountDue) {
        invoice.status = 'PAID';
        invoice.paidAt = new Date();
      } else {
        invoice.status = 'PARTIAL';
      }

      await manager.save(SubscriptionInvoice, invoice);

      return {
        invoice,
        transaction,
      };
    });

    // Gửi email sau khi transaction DB đã commit
    if (dto.paymentMethod === 'BANK_TRANSFER') {
      try {
        const invoiceWithRelations = await this.dataSource
          .getRepository(SubscriptionInvoice)
          .findOne({
            where: { id: invoiceId },
            relations: {
              subscription: {
                company: true,
              },
            },
          });

        const company = invoiceWithRelations?.subscription?.company;
        const companyEmail = company?.email;

        if (companyEmail && company) {
          await this.mailService.sendBankTransferConfirmed(
            companyEmail,
            `#${result.invoice.id}`,
            company.name,
            result.transaction.amount,
            result.transaction.paidAt,
            result.transaction.transactionCode ?? undefined,
          );
        }
      } catch (error) {
        // Không rollback giao dịch đã lưu chỉ vì gửi email thất bại
        console.error(
          'Gửi email xác nhận thanh toán chuyển khoản thất bại:',
          error,
        );
      }
    }

    return result;
  }

  // Lịch sử giao dịch của một khoản phí
  async getTransactions(invoiceId: string) {
    const invoice = await this.invoiceRepository.findById(invoiceId);

    if (!invoice) {
      throw new NotFoundException('Không tìm thấy khoản phí');
    }

    return this.transactionRepository.findByInvoiceId(invoiceId);
  }

  // Dữ liệu export: lấy toàn bộ kết quả, không phân trang
  exportData(query: QuerySubscriptionInvoiceDto) {
    return this.invoiceRepository.findAllForExport(query);
  }

  // Tạo mã qr thanh toán hóa đơn
  createInvoiceQrUrl(
    invoiceId: string,
    amount: bigint,
  ): { qrCodeUrl: string; transferContent: string } {
    const bankId = process.env.BANK_ID;
    const accountNo = process.env.BANK_ACCOUNT_NO;
    const accountName = process.env.BANK_ACCOUNT_NAME;

    if (!bankId || !accountNo || !accountName) {
      throw new InternalServerErrorException(
        'Chưa cấu hình tài khoản ngân hàng nhận tiền',
      );
    }

    // Nội dung chuyển khoản ổn định để dễ đối chiếu
    const transferContent = `WS${invoiceId}`;

    const params = new URLSearchParams({
      amount: amount.toString(),
      addInfo: transferContent,
      accountName,
    });

    const qrCodeUrl =
      `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?${params.toString()}`;

    return {
      qrCodeUrl,
      transferContent,
    };
  }

  // Tạo mã QR chuyển khoản và gửi qua email
  async createPaymentQr(
    invoiceId: string,
    dto: CreatePaymentQrDto,
  ) {
    const invoice = await this.invoiceRepository.findById(invoiceId);

    if (!invoice) {
      throw new NotFoundException('Không tìm thấy khoản phí');
    }

    // Dùng BigInt để tránh sai số với NUMERIC(18, 0)
    const amount = BigInt(dto.amount);
    const amountDue = BigInt(invoice.amountDue);
    const amountPaid = BigInt(invoice.amountPaid);
    const remaining = amountDue - amountPaid;

    if (remaining <= 0n) {
      throw new BadRequestException(
        'Hóa đơn đã được thanh toán đầy đủ',
      );
    }

    if (amount > remaining) {
      throw new BadRequestException(
        `Số tiền tạo QR vượt quá số tiền còn phải trả: ${remaining.toString()} đồng`,
      );
    }

    const bankId = process.env.BANK_ID;
    const accountNo = process.env.BANK_ACCOUNT_NO;
    const accountName = process.env.BANK_ACCOUNT_NAME;

    if (!bankId || !accountNo || !accountName) {
      throw new InternalServerErrorException(
        'Chưa cấu hình tài khoản ngân hàng nhận tiền',
      );
    }

    // Mã tham chiếu để người chuyển nhập vào nội dung chuyển khoản
    const paymentReference =
      `WS${invoice.id}-${randomBytes(5).toString('hex').toUpperCase()}`;

    // Tạo ảnh QR theo chuẩn VietQR
    const params = new URLSearchParams({
      amount: amount.toString(),
      addInfo: paymentReference,
      accountName,
    });

    const qrCodeUrl =
      `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?${params.toString()}`;

    const formattedAmount = new Intl.NumberFormat('vi-VN')
      .format(amount);

    const formattedRemaining = new Intl.NumberFormat('vi-VN')
      .format(remaining);

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
      <h2 style="color: #2563eb;">Thông tin thanh toán WorkSpace</h2>

      <p>Xin chào,</p>

      <p>
        Bạn nhận được yêu cầu thanh toán hóa đơn
        <strong>#${invoice.id}</strong>.
      </p>

      <div style="background: #f8fafc; padding: 16px; border-radius: 8px;">
        <p>
          <strong>Số tiền cần thanh toán:</strong>
          ${formattedAmount} VNĐ
        </p>
        <p>
          <strong>Số tiền còn phải trả:</strong>
          ${formattedRemaining} VNĐ
        </p>
        <p>
          <strong>Ngân hàng:</strong> ${this.escapeHtml(bankId)}
        </p>
        <p>
          <strong>Số tài khoản:</strong> ${this.escapeHtml(accountNo)}
        </p>
        <p>
          <strong>Chủ tài khoản:</strong> ${this.escapeHtml(accountName)}
        </p>
        <p>
          <strong>Nội dung chuyển khoản:</strong>
          <span style="color: #2563eb; font-weight: bold;">
            ${paymentReference}
          </span>
        </p>
      </div>

      <div style="text-align: center; margin: 24px 0;">
        <p><strong>Quét mã QR để thanh toán</strong></p>
        <img
          src="${qrCodeUrl}"
          alt="Mã QR thanh toán"
          width="280"
          style="max-width: 100%;"
        />
      </div>

      <p>
        Vui lòng chuyển khoản đúng số tiền và nội dung chuyển khoản
        được cung cấp ở trên.
      </p>

      <p style="color: #dc2626;">
        Lưu ý: Email này chỉ cung cấp thông tin thanh toán.
        Hóa đơn chỉ được cập nhật sau khi hệ thống hoặc kế toán
        xác nhận đã nhận được tiền.
      </p>

      <p>Trân trọng,<br/>Hệ thống quản lý công việc</p>
    </div>
  `;

    await this.mailService.sendMail(
      dto.recipientEmail,
      `Thông tin thanh toán hóa đơn #${invoice.id} - WorkSpace`,
      html,
    );

    return {
      message: 'Đã tạo mã QR và gửi email thanh toán thành công',
      invoiceId: invoice.id,
      amount: amount.toString(),
      remainingAmount: remaining.toString(),
      recipientEmail: dto.recipientEmail,
      paymentReference,
      qrCodeUrl,
    };
  }

  // Escape nội dung động trước khi đưa vào HTML email
  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[char];
    });
  }
}