import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { getPublicBootstrap } from '../../database/prisma/store-serializer.js';
import type {
  CreateApplicationInput,
  CreateInquiryInput,
} from './dto/public.dto.js';

@Injectable()
export class PublicService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  getBootstrap() {
    return getPublicBootstrap(this.prisma);
  }

  async createInquiry(body: CreateInquiryInput) {
    const id = `INQ-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;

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
        status: 'NEW',
        notes: '',
      },
    });

    return {
      inquiry: {
        ...created,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }

  async createApplication(body: CreateApplicationInput) {
    const id = `APP-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;

    const existingJob = await this.prisma.jobOpening.findUnique({
      where: { id: body.jobId },
      select: { id: true },
    });

    const created = await this.prisma.jobApplication.create({
      data: {
        id,
        jobId: existingJob ? existingJob.id : null,
        jobTitle: body.jobTitle,
        applicantName: body.applicantName,
        applicantPhone: body.applicantPhone,
        applicantEmail: body.applicantEmail,
        resumeName: body.resumeName,
        resumeData: body.resumeData ?? null,
        resumeSize: body.resumeSize ?? null,
        coverNote: body.coverNote,
        status: 'NEW',
      },
    });

    return {
      application: {
        id: created.id,
        jobId: created.jobId ?? body.jobId,
        jobTitle: created.jobTitle,
        applicantName: created.applicantName,
        applicantPhone: created.applicantPhone,
        applicantEmail: created.applicantEmail,
        resumeName: created.resumeName,
        resumeData: created.resumeData,
        resumeSize: created.resumeSize,
        coverNote: created.coverNote,
        status: created.status,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }
}
