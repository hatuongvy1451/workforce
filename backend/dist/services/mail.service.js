"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let MailService = MailService_1 = class MailService {
    logger = new common_1.Logger(MailService_1.name);
    async sendMail(to, subject, html) {
        if (!to?.trim()) {
            this.logger.warn('Không có email người nhận.');
            return;
        }
        const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, } = process.env;
        if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
            throw new common_1.InternalServerErrorException('Chưa cấu hình SMTP trong file .env');
        }
        const transporter = nodemailer.createTransport({
            host: SMTP_HOST,
            port: Number(SMTP_PORT || 587),
            secure: Number(SMTP_PORT || 587) === 465,
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASS,
            },
        });
        try {
            await transporter.sendMail({
                from: SMTP_FROM || SMTP_USER,
                to,
                subject,
                html,
            });
            this.logger.log(`Đã gửi email đến ${to}`);
        }
        catch (error) {
            this.logger.error(`Gửi email đến ${to} thất bại`, error instanceof Error ? error.stack : String(error));
            throw new common_1.InternalServerErrorException('Không thể gửi email thông báo');
        }
    }
    async sendTaskAssigned(to, workerName, taskCode, taskTitle, taskUrl) {
        await this.sendMail(to, `Bạn được phân công công việc ${taskCode}`, `
                <h2>Thông báo phân công công việc</h2>
                <p>Xin chào <strong>${workerName}</strong>,</p>
                <p>Bạn vừa được phân công công việc:</p>
                <ul>
                    <li>Mã công việc: ${taskCode}</li>
                    <li>Tên công việc: ${taskTitle}</li>
                </ul>
                <p>
                    <a href="${taskUrl}">Xem chi tiết công việc</a>
                </p>
            `);
    }
    async sendTaskFeedback(to, taskCode, taskTitle, workerName, status, reason, taskUrl) {
        const statusText = {
            ACCEPTED: 'đang thực hiện',
            REJECTED: 'đã từ chối',
            CLOSED: 'đã hoàn thành',
        };
        await this.sendMail(to, `Cập nhật công việc ${taskCode}`, `
                <h2>Thông báo cập nhật công việc</h2>
                <p>Thợ <strong>${workerName}</strong>
                   ${statusText[status] || 'đã cập nhật trạng thái'} công việc.</p>
                <ul>
                    <li>Mã công việc: ${taskCode}</li>
                    <li>Tên công việc: ${taskTitle}</li>
                </ul>
                ${status === 'REJECTED'
            ? `<p><strong>Lý do từ chối:</strong> ${reason}</p>`
            : ''}
                <p>
                    <a href="${taskUrl}">Xem chi tiết và phản hồi</a>
                </p>
            `);
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)()
], MailService);
//# sourceMappingURL=mail.service.js.map