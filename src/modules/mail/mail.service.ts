import dns from 'node:dns';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStatusCopy(payload: StatusEmailPayload): {
  subject: string;
  badgeText: string;
  badgeBg: string;
  badgeColor: string;
  headline: string;
  bodyParagraph: string;
  nextStep: string;
} {
  const { jobTitle, status } = payload;
  switch (status) {
    case 'SHORTLISTED':
      return {
        subject: `Application Shortlisted — ${jobTitle} | Knownexa Management Pvt. Ltd.`,
        badgeText: 'Shortlisted',
        badgeBg: '#EFF5FF',
        badgeColor: '#0047AB',
        headline: `Your application for ${jobTitle} has been shortlisted.`,
        bodyParagraph: `Thank you for applying for the ${jobTitle} position at Knownexa Management Private Limited. After reviewing your resume and profile, our recruitment committee is pleased to inform you that your application has been shortlisted.`,
        nextStep:
          'A member of our HR team will reach out to you shortly via phone, WhatsApp, or email to schedule the next round of discussion.',
      };
    case 'INTERVIEW':
      return {
        subject: `Interview Stage Notification — ${jobTitle} | Knownexa Management Pvt. Ltd.`,
        badgeText: 'Interview Scheduled',
        badgeBg: '#EEF2FF',
        badgeColor: '#3730A3',
        headline: `You have been invited to the Interview round for ${jobTitle}.`,
        bodyParagraph: `Following the review of your application for the ${jobTitle} position at Knownexa Management Private Limited, your candidacy has been advanced to the Interview stage.`,
        nextStep:
          'Our HR coordinator will confirm your interview date, time slot, and meeting details shortly. Please keep your phone and email accessible.',
      };
    case 'HIRED':
      return {
        subject: `Offer & Selection Confirmation — ${jobTitle} | Knownexa Management Pvt. Ltd.`,
        badgeText: 'Selected / Hired',
        badgeBg: '#ECFDF5',
        badgeColor: '#047857',
        headline: `Congratulations! You have been selected for ${jobTitle}.`,
        bodyParagraph: `We are pleased to formally confirm your selection for the ${jobTitle} role at Knownexa Management Private Limited following your evaluation and discussions with our hiring team.`,
        nextStep:
          'Our HR onboarding desk will share your formal offer letter, compensation breakdown, and joining documentation shortly.',
      };
    case 'REJECTED':
      return {
        subject: `Application Status Update — ${jobTitle} | Knownexa Management Pvt. Ltd.`,
        badgeText: 'Not Selected',
        badgeBg: '#FFF1F2',
        badgeColor: '#BE123C',
        headline: `Update regarding your application for ${jobTitle}.`,
        bodyParagraph: `Thank you for taking the time to apply and share your profile for the ${jobTitle} role at Knownexa Management Private Limited. After careful consideration by our hiring team, we regret to inform you that we will not be proceeding with your application for this opening.`,
        nextStep:
          'We sincerely appreciate your interest in Knownexa and will retain your profile for suitable future opportunities.',
      };
    case 'NEW':
    default:
      return {
        subject: `Application Status: Under Review — ${jobTitle} | Knownexa Management Pvt. Ltd.`,
        badgeText: 'Under Review',
        badgeBg: '#FFF3E8',
        badgeColor: '#D96000',
        headline: `Your application for ${jobTitle} is under review.`,
        bodyParagraph: `This is to confirm that your application for the ${jobTitle} role at Knownexa Management Private Limited is currently under review by our recruitment desk.`,
        nextStep:
          'You will receive an automatic email notification as soon as there is an update on your application stage.',
      };
  }
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private etherealTransporterPromise: Promise<Transporter> | null = null;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  private hasRealSmtp(): boolean {
    const user = this.configService.get<string>('SMTP_USER')?.trim();
    const pass = this.configService.get<string>('SMTP_PASS')?.trim();
    const host = this.configService.get<string>('SMTP_HOST')?.trim();
    const isGmailUser = Boolean(user && user.toLowerCase().endsWith('@gmail.com'));
    return Boolean(user && pass && (host || isGmailUser));
  }

  private async resolveSmtpHost(host: string): Promise<string> {
    try {
      const looked = await dns.promises.lookup(host, { family: 4 });
      if (looked?.address) return looked.address;
    } catch {
      // fall through to c-ares resolve4
    }
    try {
      const ips = await dns.promises.resolve4(host);
      if (ips.length > 0) return ips[0];
    } catch {
      // fall through to public DNS resolver fallback
    }
    try {
      const resolver = new dns.promises.Resolver({ timeout: 4000 });
      resolver.setServers(['8.8.8.8', '1.1.1.1']);
      const ips = await resolver.resolve4(host);
      if (ips.length > 0) return ips[0];
    } catch {
      // fall back to raw hostname
    }
    return host;
  }

  private async getRealTransporter(): Promise<Transporter> {
    const user = this.configService.get<string>('SMTP_USER')!.trim();
    const pass = this.configService.get<string>('SMTP_PASS')!.trim();
    const configuredHost = this.configService.get<string>('SMTP_HOST')?.trim();
    const host = configuredHost || 'smtp.gmail.com';
    const port = this.configService.get<number>('SMTP_PORT', 587);
    const secure =
      this.configService.get<string>('SMTP_SECURE') === 'true' || port === 465;

    const connectHost = await this.resolveSmtpHost(host);

    return nodemailer.createTransport({
      host: connectHost,
      port,
      secure,
      auth: { user, pass },
      tls: { servername: host },
      connectionTimeout: 12000,
      greetingTimeout: 12000,
    });
  }

  private getEtherealTransporter(): Promise<Transporter> {
    if (!this.etherealTransporterPromise) {
      this.etherealTransporterPromise = nodemailer
        .createTestAccount()
        .then((account) =>
          nodemailer.createTransport({
            host: account.smtp.host,
            port: account.smtp.port,
            secure: account.smtp.secure,
            auth: {
              user: account.user,
              pass: account.pass,
            },
          }),
        );
    }
    return this.etherealTransporterPromise;
  }

  async sendApplicationStatusEmail(
    payload: StatusEmailPayload,
  ): Promise<EmailNotificationResult> {
    const copy = buildStatusCopy(payload);
    const company = await this.prisma.companySetting
      .findUnique({ where: { id: 1 } })
      .catch(() => null);

    const companyName = company?.legalName || 'Knownexa Management Pvt. Ltd.';
    const hrEmail = company?.email || 'hr@knownexa.com';
    const hrPhone = Array.isArray(company?.salesPhones)
      ? (company.salesPhones[0] as string | undefined) || ''
      : '';
    const officeAddress = company?.address || 'Noida Sector 2, Uttar Pradesh';

    const smtpUser = this.configService.get<string>('SMTP_USER')?.trim();
    const from =
      this.configService.get<string>('SMTP_FROM')?.trim() ||
      (smtpUser ? `${companyName} <${smtpUser}>` : `${companyName} HR Desk <${hrEmail}>`);

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#F3F6FB; padding:28px 16px; color:#0A1D3B;">
        <div style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #E2E8F0; border-radius:14px; overflow:hidden;">
          <div style="background:#001233; padding:22px 26px; color:#ffffff; border-bottom:3px solid #FF7A00;">
            <div style="font-size:11px; letter-spacing:0.14em; text-transform:uppercase; color:#FF9B3D; font-weight:700;">${escapeHtml(companyName)}</div>
            <div style="font-size:18px; font-weight:700; margin-top:4px;">Recruitment &amp; Talent Acquisition Desk</div>
          </div>
          <div style="padding:26px;">
            <span style="display:inline-block; padding:4px 10px; border-radius:6px; font-size:12px; font-weight:700; background:${copy.badgeBg}; color:${copy.badgeColor};">
              ${escapeHtml(copy.badgeText)}
            </span>
            <h2 style="margin:14px 0 12px; font-size:18px; color:#0A1D3B;">${escapeHtml(copy.headline)}</h2>
            <p style="margin:0 0 12px; font-size:14px; line-height:1.65; color:#334155;">
              Dear <strong>${escapeHtml(payload.applicantName)}</strong>,
            </p>
            <p style="margin:0 0 12px; font-size:14px; line-height:1.65; color:#334155;">
              ${escapeHtml(copy.bodyParagraph)}
            </p>
            <p style="margin:0 0 20px; font-size:14px; line-height:1.65; color:#334155;">
              ${escapeHtml(copy.nextStep)}
            </p>
            <table style="width:100%; border-collapse:collapse; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; font-size:12.5px; color:#334155;">
              <tr>
                <td style="padding:9px 14px; border-bottom:1px solid #E2E8F0; color:#64748B; width:150px;"><strong>Application ID</strong></td>
                <td style="padding:9px 14px; border-bottom:1px solid #E2E8F0; font-family:monospace;">${escapeHtml(payload.applicationId)}</td>
              </tr>
              <tr>
                <td style="padding:9px 14px; border-bottom:1px solid #E2E8F0; color:#64748B;"><strong>Position Applied</strong></td>
                <td style="padding:9px 14px; border-bottom:1px solid #E2E8F0;">${escapeHtml(payload.jobTitle)}</td>
              </tr>
              <tr>
                <td style="padding:9px 14px; color:#64748B;"><strong>Current Status</strong></td>
                <td style="padding:9px 14px; font-weight:700; color:${copy.badgeColor};">${escapeHtml(copy.badgeText)}</td>
              </tr>
            </table>
            <p style="margin:20px 0 0; font-size:13.5px; line-height:1.6; color:#334155;">
              Warm regards,<br />
              <strong>HR &amp; Recruitment Team</strong><br />
              ${escapeHtml(companyName)}
            </p>
          </div>
          <div style="padding:14px 26px; background:#F8FAFC; border-top:1px solid #E2E8F0; font-size:12px; color:#64748B;">
            ${escapeHtml(officeAddress)} · Email: ${escapeHtml(hrEmail)}${hrPhone ? ` · Phone: ${escapeHtml(hrPhone)}` : ''}
          </div>
        </div>
      </div>
    `;

    const text = [
      `Dear ${payload.applicantName},`,
      '',
      copy.headline,
      '',
      copy.bodyParagraph,
      '',
      copy.nextStep,
      '',
      `Application ID: ${payload.applicationId}`,
      `Position Applied: ${payload.jobTitle}`,
      `Current Status: ${copy.badgeText}`,
      '',
      'Warm regards,',
      'HR & Recruitment Team',
      companyName,
      `${officeAddress} | ${hrEmail}${hrPhone ? ` | ${hrPhone}` : ''}`,
    ].join('\n');

    const usingRealSmtp = this.hasRealSmtp();
    const isProd =
      this.configService.get<string>('NODE_ENV', 'development') === 'production';

    if (!usingRealSmtp && isProd) {
      this.logger.warn(
        `SMTP is not configured in production; skipped email notification for ${payload.applicantEmail}.`,
      );
      return {
        sent: false,
        mode: 'log',
        recipient: payload.applicantEmail,
        subject: copy.subject,
        error: 'SMTP is not configured in production.',
      };
    }

    try {
      const transporter = usingRealSmtp
        ? await this.getRealTransporter()
        : await this.getEtherealTransporter();

      const info = await transporter.sendMail({
        from,
        replyTo: hrEmail,
        to: payload.applicantEmail,
        subject: copy.subject,
        text,
        html,
      });

      const previewUrl = usingRealSmtp
        ? undefined
        : nodemailer.getTestMessageUrl(info) || undefined;

      this.logger.log(
        `Status email (${payload.status}) dispatched to ${payload.applicantEmail} via ${usingRealSmtp ? 'SMTP' : 'Ethereal'}${previewUrl ? ` [Preview: ${previewUrl}]` : ''}`,
      );

      return {
        sent: true,
        mode: usingRealSmtp ? 'smtp' : 'ethereal',
        recipient: payload.applicantEmail,
        subject: copy.subject,
        previewUrl,
      };
    } catch (err) {
      this.etherealTransporterPromise = null;
      const msg = err instanceof Error ? err.message : 'Mail delivery failed';
      this.logger.warn(
        `Could not deliver status email to ${payload.applicantEmail}: ${msg}`,
      );
      return {
        sent: false,
        mode: 'log',
        recipient: payload.applicantEmail,
        subject: copy.subject,
        error: msg,
      };
    }
  }
}
