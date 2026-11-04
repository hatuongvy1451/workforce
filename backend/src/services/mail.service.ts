import {
    Injectable,
    InternalServerErrorException,
    Logger,
} from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);

    async sendMail(
        to: string,
        subject: string,
        html: string,
    ): Promise<void> {
        if (!to?.trim()) {
            this.logger.warn('Không có email người nhận.');
            return;
        }

        const {
            SMTP_HOST,
            SMTP_PORT,
            SMTP_USER,
            SMTP_PASS,
            SMTP_FROM,
        } = process.env;

        if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
            this.logger.error(
                `Thiếu cấu hình SMTP: HOST=${!!SMTP_HOST}, PORT=${!!SMTP_PORT}, USER=${!!SMTP_USER}, PASS=${!!SMTP_PASS}`,
            );

            throw new InternalServerErrorException(
                'Chưa cấu hình SMTP trong file .env',
            );
        }

        const port = Number(SMTP_PORT || 587);

        const transporter = nodemailer.createTransport({
            host: SMTP_HOST,
            port,
            secure: port === 465,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS.replace(/\s/g, ''),
            },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000,
        });

        try {
            this.logger.log('Đang kiểm tra kết nối SMTP...');

            await transporter.verify();

            this.logger.log('Kết nối SMTP thành công.');

            const info = await transporter.sendMail({
                from: SMTP_FROM || SMTP_USER,
                to,
                subject,
                html,
            });

            this.logger.log(
                `Gửi email thành công đến ${to}. Message ID: ${info.messageId}`,
            );
        } catch (error) {
            this.logger.error(
                `Gửi email đến ${to} thất bại: ${error instanceof Error
                    ? error.message
                    : String(error)
                }`,
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Không thể gửi email thông báo',
            );
        }
    }

    async sendMailWithQr(
        to: string,
        subject: string,
        html: string,
        qrImageBuffer: Buffer,
    ): Promise<void> {
        if (!to?.trim()) {
            this.logger.warn('Không có email người nhận.');
            return;
        }

        const {
            SMTP_HOST,
            SMTP_PORT,
            SMTP_USER,
            SMTP_PASS,
            SMTP_FROM,
        } = process.env;

        if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
            throw new InternalServerErrorException(
                'Chưa cấu hình SMTP trong file .env',
            );
        }

        const port = Number(SMTP_PORT || 587);

        const transporter = nodemailer.createTransport({
            host: SMTP_HOST,
            port,
            secure: port === 465,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS.replace(/\s/g, ''),
            },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000,
        });

        try {
            await transporter.verify();

            const info = await transporter.sendMail({
                from: SMTP_FROM || SMTP_USER,
                to,
                subject,
                html,
                attachments: [
                    {
                        filename: 'workspace-payment-qr.png',
                        content: qrImageBuffer,
                        contentType: 'image/png',
                        cid: 'paymentQr',
                    },
                ],
            });

            this.logger.log(
                `Gửi email nhắc hạn kèm QR thành công đến ${to}. Message ID: ${info.messageId}`,
            );
        } catch (error) {
            this.logger.error(
                `Gửi email nhắc hạn kèm QR đến ${to} thất bại: ${error instanceof Error ? error.message : String(error)
                }`,
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Không thể gửi email nhắc hạn thanh toán kèm QR',
            );
        }
    }

    async sendTaskAssigned(
        to: string,
        workerName: string,
        taskCode: string,
        taskTitle: string,
        taskUrl: string,
    ): Promise<void> {
        await this.sendMail(
            to,
            `Bạn được phân công công việc ${taskCode}`,
            `
            <h2>Thông báo phân công công việc</h2>
            <p>Xin chào <strong>${workerName}</strong>,</p>
            <p>Bạn vừa được phân công công việc:</p>
            <ul>
                <li>Mã công việc: ${taskCode}</li>
                <li>Tên công việc: ${taskTitle}</li>
            </ul>
            <p>
                Vui lòng nhấn vào liên kết bên dưới để xem chi tiết công việc.
            </p>
            <p>
                <a href="${taskUrl}">Xem chi tiết công việc</a>
            </p>
            <p>
                <em>Lưu ý: Bạn cần đăng nhập vào hệ thống bằng tài khoản
                của mình để xem chi tiết công việc.</em>
            </p>
            <p>Trân trọng,<br>Hệ thống quản lý công việc</p>
        `,
        );
    }

    async sendTaskFeedback(
        to: string,
        taskCode: string,
        taskTitle: string,
        workerName: string,
        status: string,
        reason: string,
        taskUrl: string,
    ): Promise<void> {
        const statusText: Record<string, string> = {
            ACCEPTED: 'đã chấp nhận và đang thực hiện',
            REJECTED: 'đã từ chối',
            CLOSED: 'đã hoàn thành',
        };

        await this.sendMail(
            to,
            `Cập nhật công việc ${taskCode}`,
            `
            <h2>Thông báo cập nhật công việc</h2>
            <p>
                Người lao động <strong>${workerName}</strong>
                ${statusText[status] || 'đã cập nhật trạng thái'} công việc.
            </p>
            <ul>
                <li>Mã công việc: ${taskCode}</li>
                <li>Tên công việc: ${taskTitle}</li>
            </ul>
            ${status === 'REJECTED'
                ? `<p><strong>Lý do từ chối:</strong> ${reason}</p>`
                : ''
            }
            <p>
                Nhấn vào liên kết bên dưới để xem chi tiết công việc
                và thực hiện phản hồi nếu cần:
            </p>
            <p>
                <a href="${taskUrl}">Xem chi tiết công việc</a>
            </p>
            <p>
                <em>Lưu ý: Bạn cần đăng nhập vào hệ thống bằng tài khoản
                của mình để xem chi tiết và thực hiện phản hồi.</em>
            </p>
            <p>Trân trọng,<br>Hệ thống quản lý công việc</p>
        `,
        );
    }

    // Hàm nhắc hạn thanh toán hóa đơn theo kỳ của doanh nghiệp
    async sendSubscriptionInvoiceReminder(
        to: string,
        invoiceId: string,
        companyName: string,
        dueDate: string,
        amountDue: string,
        amountPaid: string,
        reminderType: 'DUE_SOON' | 'OVERDUE',
        qrImageBuffer: Buffer,
        transferContent: string,
    ): Promise<void> {
        const remaining = BigInt(amountDue) - BigInt(amountPaid);

        if (remaining <= 0n) {
            return;
        }

        const formattedRemaining = new Intl.NumberFormat('vi-VN').format(
            remaining,
        );

        const formattedDueDate = new Date(
            `${dueDate}T00:00:00`,
        ).toLocaleDateString('vi-VN');

        const isOverdue = reminderType === 'OVERDUE';

        const subject = isOverdue
            ? `Thông báo hóa đơn quá hạn #${invoiceId} - WorkSpace`
            : `Nhắc hạn thanh toán hóa đơn #${invoiceId} - WorkSpace`;

        const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
      <h2 style="color: ${isOverdue ? '#dc2626' : '#2563eb'};">
        ${isOverdue ? 'Thông báo hóa đơn quá hạn' : 'Nhắc hạn thanh toán'}
      </h2>

      <p>Xin chào <strong>${this.escapeHtml(companyName)}</strong>,</p>

      <p>
        ${isOverdue
                ? 'Hóa đơn của công ty đã quá hạn thanh toán.'
                : 'Hóa đơn của công ty sắp đến hạn thanh toán.'
            }
      </p>

      <div style="background: #f8fafc; padding: 16px; border-radius: 8px;">
        <p><strong>Mã hóa đơn:</strong> #${this.escapeHtml(invoiceId)}</p>
        <p><strong>Hạn thanh toán:</strong> ${formattedDueDate}</p>
        <p>
          <strong>Số tiền còn phải thanh toán:</strong>
          <span style="color: ${isOverdue ? '#dc2626' : '#2563eb'}; font-weight: bold;">
            ${formattedRemaining} VNĐ
          </span>
        </p>
      </div>

      <h3>Quét mã QR để thanh toán</h3>

      <div style="text-align: center; margin: 20px 0;">
        <img
          src="cid:paymentQr"
          alt="Mã QR thanh toán hóa đơn"
          width="260"
          style="width: 260px; max-width: 100%; height: auto;"
        />
      </div>

      <p>
        <strong>Nội dung chuyển khoản:</strong>
        ${this.escapeHtml(transferContent)}
      </p>

      <p style="color: #dc2626; font-size: 13px;">
        Lưu ý: Việc tạo hoặc gửi mã QR không đồng nghĩa hóa đơn đã được thanh toán.
        Công nợ chỉ được cập nhật sau khi kế toán xác nhận đã nhận tiền.
      </p>

      <p>Trân trọng,<br/>Hệ thống WorkSpace</p>
    </div>
  `;

        await this.sendMailWithQr(
            to,
            subject,
            html,
            qrImageBuffer,
        );
    }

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

    async sendBankTransferConfirmed(
        to: string,
        invoiceCode: string,
        companyName: string,
        amount: string | number,
        paidAt: Date | string,
        transactionCode?: string,
    ): Promise<void> {
        const formatCurrency = (value: string | number): string =>
            new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                maximumFractionDigits: 0,
            }).format(Number(value));

        const formatDate = (value: Date | string): string =>
            new Date(value).toLocaleString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
            });

        await this.sendMail(
            to,
            `Xác nhận thanh toán hóa đơn ${invoiceCode} - WorkSpace`,
            `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; color: #333;">
                <h2 style="color: #16a34a;">Xác nhận thanh toán thành công</h2>

                <p>
                    Xin chào <strong>${this.escapeHtml(companyName)}</strong>,
                </p>

                <p>
                    Kế toán đã xác nhận nhận được khoản thanh toán chuyển khoản
                    của quý doanh nghiệp. Thông tin thanh toán như sau:
                </p>

                <div style="padding: 16px; background: #f8fafc; border-radius: 8px;">
                    <p>
                        <strong>Mã hóa đơn:</strong>
                        ${this.escapeHtml(invoiceCode)}
                    </p>

                    <p>
                        <strong>Số tiền đã xác nhận:</strong>
                        <span style="color: #16a34a; font-weight: bold;">
                            ${formatCurrency(amount)}
                        </span>
                    </p>

                    <p>
                        <strong>Thời gian xác nhận:</strong>
                        ${formatDate(paidAt)}
                    </p>

                    ${transactionCode
                ? `
                                <p>
                                    <strong>Mã giao dịch:</strong>
                                    ${this.escapeHtml(transactionCode)}
                                </p>
                            `
                : ''
            }
                <p>
                    Quý doanh nghiệp vui lòng lưu lại email này để đối chiếu
                    khi cần thiết.
                </p>

                <p>
                    Trân trọng,<br>
                    Hệ thống quản lý công việc
                </p>
            </div>
        `,
        );
    }
}
