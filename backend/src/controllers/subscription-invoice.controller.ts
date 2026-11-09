import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Res,
  Req,
} from '@nestjs/common';
import { Response, Request } from 'express';
import ExcelJS from 'exceljs';

import { SubscriptionInvoiceService } from '../services/subscription-invoice.service';

import { CreateSubscriptionInvoiceDto } from '../dto/subscription/create-subscription-invoice.dto';
import { RecordPaymentDto } from '../dto/subscription/record-payment.dto';
import { QuerySubscriptionInvoiceDto } from '../dto/subscription/query-subscription-invoice.dto';
import { CreatePaymentQrDto } from '../dto/subscription/create-payment-qr.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('Subscription Invoices - Hóa đơn đăng ký dịch vụ')
@ApiBearerAuth()
@Controller('subscription-invoices')
export class SubscriptionInvoiceController {
  constructor(
    private readonly invoiceService: SubscriptionInvoiceService,
  ) { }

  // POST /subscription-invoices
  @Post()
  create(@Body() dto: CreateSubscriptionInvoiceDto) {
    return this.invoiceService.create(dto);
  }

  // GET /subscription-invoices?search=abc&status=PAID&billingMonth=2026-11&page=1&limit=10
  @Get()
  findAll(@Query() query: QuerySubscriptionInvoiceDto) {
    return this.invoiceService.findAll(query);
  }

  // GET /subscription-invoices/export/excel
  @Get('export/excel')
  async exportExcel(
    @Query() query: QuerySubscriptionInvoiceDto,
    @Res() res: Response,
  ) {
    const invoices = await this.invoiceService.exportData(query);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Doanh nghiệp');

    worksheet.columns = [
      { header: 'Mã doanh nghiệp', key: 'companyCode', width: 20 },
      { header: 'Tên doanh nghiệp', key: 'companyName', width: 30 },
      { header: 'Mã số thuế', key: 'taxCode', width: 20 },
      { header: 'Kỳ bắt đầu', key: 'periodStart', width: 15 },
      { header: 'Kỳ kết thúc', key: 'periodEnd', width: 15 },
      { header: 'Ngày đến hạn', key: 'dueDate', width: 15 },
      { header: 'Phải trả', key: 'amountDue', width: 18 },
      { header: 'Đã trả', key: 'amountPaid', width: 18 },
      { header: 'Còn nợ', key: 'remaining', width: 18 },
      { header: 'Trạng thái', key: 'status', width: 18 },
      { header: 'Người trả tiền', key: 'payerName', width: 30 },
      { header: 'Mã giao dịch', key: 'transactionCode', width: 30 },
      { header: 'Chi tiết thanh toán', key: 'paymentDetails', width: 45 },
    ];

    for (const invoice of invoices) {
      const transactions = invoice.transactions ?? [];

      const paymentDetails = transactions.map((transaction) => {
        const amount = BigInt(transaction.amount || '0');

        return [
          `Người trả: ${transaction.payerName || 'Không có thông tin'}`,
          `Số tiền: ${amount.toString()}`,
          `Mã GD: ${transaction.transactionCode || 'Không có'}`,
          `Ngày trả: ${transaction.paidAt
            ? new Date(transaction.paidAt).toLocaleString('vi-VN')
            : ''}`,
        ].join(' | ');
      });

      const payerNames = [
        ...new Set(
          transactions
            .map((transaction) => transaction.payerName)
            .filter((name): name is string => Boolean(name?.trim())),
        ),
      ];

      const transactionCodes = [
        ...new Set(
          transactions
            .map((transaction) => transaction.transactionCode)
            .filter((code): code is string => Boolean(code?.trim())),
        ),
      ];

      const amountDue = BigInt(invoice.amountDue || '0');
      const amountPaid = BigInt(invoice.amountPaid || '0');

      worksheet.addRow({
        companyCode: invoice.company?.code ?? '',
        companyName: invoice.company?.name ?? '',
        taxCode: invoice.company?.taxCode ?? '',
        periodStart: invoice.billingPeriodStart,
        periodEnd: invoice.billingPeriodEnd,
        dueDate: invoice.dueDate,
        amountDue: amountDue.toString(),
        amountPaid: amountPaid.toString(),
        remaining: (amountDue - amountPaid).toString(),
        status: invoice.status,
        payerName: payerNames.join(', '),
        transactionCode: transactionCodes.join(', '),
        paymentDetails: paymentDetails.join('\n'),
      });
    }

    worksheet.getRow(1).font = { bold: true };

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.getCell(13).alignment = {
          wrapText: true,
          vertical: 'top',
        };
      }
    });

    // Sheet 2: Chi tiết thanh toán
    const paymentSheet = workbook.addWorksheet('Chi tiết thanh toán');

    paymentSheet.columns = [
      { header: 'Mã hóa đơn', key: 'invoiceId', width: 18 },
      { header: 'Mã doanh nghiệp', key: 'companyCode', width: 20 },
      { header: 'Tên doanh nghiệp', key: 'companyName', width: 30 },
      { header: 'Mã số thuế', key: 'taxCode', width: 20 },
      { header: 'Kỳ thanh toán', key: 'billingPeriod', width: 25 },
      { header: 'Số tiền thanh toán', key: 'amount', width: 20 },
      { header: 'Người thanh toán', key: 'payerName', width: 25 },
      { header: 'Thông tin người trả', key: 'payerReference', width: 25 },
      { header: 'Phương thức', key: 'paymentMethod', width: 18 },
      { header: 'Mã giao dịch', key: 'transactionCode', width: 30 },
      { header: 'Ghi chú', key: 'note', width: 35 },
      { header: 'Ngày thanh toán', key: 'paidAt', width: 22 },
    ];

    for (const invoice of invoices) {
      for (const transaction of invoice.transactions ?? []) {
        paymentSheet.addRow({
          invoiceId: invoice.id,
          companyCode: invoice.company?.code ?? '',
          companyName: invoice.company?.name ?? '',
          taxCode: invoice.company?.taxCode ?? '',
          billingPeriod:
            `${invoice.billingPeriodStart ?? ''} - ${invoice.billingPeriodEnd ?? ''}`,
          amount: BigInt(transaction.amount || '0').toString(),
          payerName: transaction.payerName ?? '',
          payerReference: transaction.payerReference ?? '',
          paymentMethod: transaction.paymentMethod ?? '',
          transactionCode: transaction.transactionCode ?? '',
          note: transaction.note ?? '',
          paidAt: transaction.paidAt
            ? new Date(transaction.paidAt).toLocaleString('vi-VN')
            : '',
        });
      }
    }

    paymentSheet.getRow(1).font = { bold: true };

    paymentSheet.views = [{ state: 'frozen', ySplit: 1 }];
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="subscription-payments.xlsx"',
    );

    res.send(Buffer.from(buffer));
  }

  // GET /subscription-invoices/:id
  @Get(':id')
  findById(@Param('id') id: string) {
    return this.invoiceService.findById(id);
  }

  // POST /subscription-invoices/:id/payments
  @Post(':id/payments')
  recordPayment(
    @Param('id') id: string,
    @Body() dto: RecordPaymentDto,
    @Req() req: Request,
  ) {
    // Điều chỉnh theo cấu trúc JWT user hiện tại của bạn
    const user = (req as Request & { user?: { id?: string } }).user;

    return this.invoiceService.recordPayment(
      id,
      dto,
      user?.id,
    );
  }

  // GET /subscription-invoices/:id/payments
  @Get(':id/payments')
  getTransactions(@Param('id') id: string) {
    return this.invoiceService.getTransactions(id);
  }

  // POST /subscription-invoices/:id/payment-qr
  @Post(':id/payment-qr')
  createPaymentQr(
    @Param('id') id: string,
    @Body() dto: CreatePaymentQrDto,
  ) {
    return this.invoiceService.createPaymentQr(id, dto);
  }
}