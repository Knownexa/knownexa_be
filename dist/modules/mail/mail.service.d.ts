import { ConfigService } from '@nestjs/config';
import type { ApplicationStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service.js';
export interface EmailNotificationResult {
    sent: boolean;
    mode: 'smtp' | 'ethereal' | 'log';
    recipient: string;
    subject: string;
    previewUrl?: string;
    error?: string;
}
interface StatusEmailPayload {
    applicantName: string;
    applicantEmail: string;
    jobTitle: string;
    applicationId: string;
    status: ApplicationStatus;
}
export declare class MailService {
    private readonly configService;
    private readonly prisma;
    private readonly logger;
    private etherealTransporterPromise;
    constructor(configService: ConfigService, prisma: PrismaService);
    private hasRealSmtp;
    private resolveSmtpHost;
    private getRealTransporter;
    private getEtherealTransporter;
    sendApplicationStatusEmail(payload: StatusEmailPayload): Promise<EmailNotificationResult>;
}
export {};
