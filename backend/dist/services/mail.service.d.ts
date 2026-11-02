export declare class MailService {
    private readonly logger;
    sendMail(to: string, subject: string, html: string): Promise<void>;
    sendTaskAssigned(to: string, workerName: string, taskCode: string, taskTitle: string, taskUrl: string): Promise<void>;
    sendTaskFeedback(to: string, taskCode: string, taskTitle: string, workerName: string, status: string, reason: string, taskUrl: string): Promise<void>;
}
