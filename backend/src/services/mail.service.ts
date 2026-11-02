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
}
