import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import {
  resetCatalogAndSampleData,
  toServiceCreateManyInputs,
} from '../../database/prisma/seed-database.js';
import { getAdminBootstrap } from '../../database/prisma/store-serializer.js';
import {
  MailService,
  type EmailNotificationResult,
} from '../mail/mail.service.js';
import type {
  CompanySettingsInput,
  CreateAdminInquiryInput,
  JobInput,
  PatchApplicationInput,
  PatchInquiryInput,
  ServiceInput,
  TeamMemberInput,
  TestimonialInput,
  TimelineItemInput,
} from './dto/admin.dto.js';

@Injectable()
export class AdminService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(MailService) private readonly mailService: MailService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  getBootstrap() {
    return getAdminBootstrap(this.prisma);
  }

  async createInquiry(body: CreateAdminInquiryInput) {
    const id =
      body.id ||
      `INQ-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;

    const created = await this.prisma.consultationInquiry.create({
      data: {
        id,
        name: body.name,
        company: body.company,
        phone: body.phone,
        email: body.email,
        service: body.service,
        headcount: body.headcount,
        message: body.message,
        status: body.status,
        notes: body.notes,
      },
    });

    return {
      inquiry: { ...created, createdAt: created.createdAt.toISOString() },
    };
  }

  async patchInquiry(id: string, patch: PatchInquiryInput) {
    const existing = await this.prisma.consultationInquiry.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Inquiry not found');
    }

    const updated = await this.prisma.consultationInquiry.update({
      where: { id },
      data: patch,
    });

    return {
      inquiry: { ...updated, createdAt: updated.createdAt.toISOString() },
    };
  }

  async deleteInquiry(id: string) {
    const existing = await this.prisma.consultationInquiry.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Inquiry not found');
    }
    await this.prisma.consultationInquiry.delete({ where: { id } });
    return { deleted: true, id };
  }

  async patchApplication(id: string, body: PatchApplicationInput) {
    const existing = await this.prisma.jobApplication.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Application not found');
    }

    const updated = await this.prisma.jobApplication.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.resumeName !== undefined ? { resumeName: body.resumeName } : {}),
        ...(body.resumeData !== undefined ? { resumeData: body.resumeData } : {}),
        ...(body.resumeSize !== undefined ? { resumeSize: body.resumeSize } : {}),
      },
    });

    let emailNotification: EmailNotificationResult | undefined;
    if (body.status !== undefined && body.status !== existing.status) {
      emailNotification = await this.mailService.sendApplicationStatusEmail({
        applicantName: updated.applicantName,
        applicantEmail: updated.applicantEmail,
        jobTitle: updated.jobTitle,
        applicationId: updated.id,
        status: updated.status,
      });
    }

    return {
      application: {
        ...updated,
        jobId: updated.jobId ?? 0,
        createdAt: updated.createdAt.toISOString(),
      },
      ...(emailNotification ? { emailNotification } : {}),
    };
  }

  async deleteApplication(id: string) {
    const existing = await this.prisma.jobApplication.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException('Application not found');
    }
    await this.prisma.jobApplication.delete({ where: { id } });
    return { deleted: true, id };
  }

  private async replaceCollection(
    count: number,
    replaceFn: (tx: Prisma.TransactionClient) => Promise<void>,
  ) {
    await this.prisma.$transaction(replaceFn, {
      maxWait: 15000,
      timeout: 45000,
    });
    return { saved: true, count };
  }

  async saveJobs(jobs: JobInput[]) {
    return this.replaceCollection(jobs.length, async (tx) => {
      await tx.jobOpening.deleteMany();
      if (jobs.length > 0) {
        await tx.jobOpening.createMany({
          data: jobs.map((job, idx) => ({ ...job, sortOrder: idx })),
        });
      }
    });
  }

  async saveTeam(team: TeamMemberInput[]) {
    return this.replaceCollection(team.length, async (tx) => {
      await tx.teamMember.deleteMany();
      if (team.length > 0) {
        await tx.teamMember.createMany({
          data: team.map((member, idx) => ({ ...member, sortOrder: idx })),
        });
      }
    });
  }

  async saveTestimonials(testimonials: TestimonialInput[]) {
    return this.replaceCollection(testimonials.length, async (tx) => {
      await tx.testimonial.deleteMany();
      if (testimonials.length > 0) {
        await tx.testimonial.createMany({
          data: testimonials.map((item, idx) => ({ ...item, sortOrder: idx })),
        });
      }
    });
  }

  async saveTimeline(timeline: TimelineItemInput[]) {
    return this.replaceCollection(timeline.length, async (tx) => {
      await tx.statutoryTimelineItem.deleteMany();
      if (timeline.length > 0) {
        await tx.statutoryTimelineItem.createMany({
          data: timeline.map((item, idx) => ({ ...item, sortOrder: idx })),
        });
      }
    });
  }

  async saveServices(services: ServiceInput[]) {
    return this.replaceCollection(services.length, async (tx) => {
      await tx.serviceContent.deleteMany();
      const rows = toServiceCreateManyInputs(services);
      if (rows.length > 0) {
        await tx.serviceContent.createMany({ data: rows });
      }
    });
  }

  async saveSettings(settings: CompanySettingsInput) {
    await this.prisma.companySetting.upsert({
      where: { id: 1 },
      update: settings,
      create: { id: 1, ...settings },
    });
    return { saved: true, companySettings: settings };
  }

  async resetDefaults() {
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    const allowReset =
      this.configService.get<string>('ALLOW_ADMIN_RESET', 'false') === 'true';
    if (nodeEnv === 'production' && !allowReset) {
      throw new ForbiddenException(
        'Resetting catalog and live records is disabled in production.',
      );
    }
    await resetCatalogAndSampleData(this.prisma);
    return getAdminBootstrap(this.prisma);
  }
}
