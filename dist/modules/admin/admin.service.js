var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { resetCatalogAndSampleData } from '../../database/prisma/seed-database.js';
import { getAdminBootstrap } from '../../database/prisma/store-serializer.js';
import { MailService, } from '../mail/mail.service.js';
let AdminService = class AdminService {
    prisma;
    mailService;
    constructor(prisma, mailService) {
        this.prisma = prisma;
        this.mailService = mailService;
    }
    getBootstrap() {
        return getAdminBootstrap(this.prisma);
    }
    async createInquiry(body) {
        const id = body.id ||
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
    async patchInquiry(id, patch) {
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
    async deleteInquiry(id) {
        const existing = await this.prisma.consultationInquiry.findUnique({
            where: { id },
        });
        if (!existing) {
            throw new NotFoundException('Inquiry not found');
        }
        await this.prisma.consultationInquiry.delete({ where: { id } });
        return { deleted: true, id };
    }
    async patchApplication(id, body) {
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
        let emailNotification;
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
    async deleteApplication(id) {
        const existing = await this.prisma.jobApplication.findUnique({
            where: { id },
        });
        if (!existing) {
            throw new NotFoundException('Application not found');
        }
        await this.prisma.jobApplication.delete({ where: { id } });
        return { deleted: true, id };
    }
    async saveJobs(jobs) {
        await this.prisma.$transaction(async (tx) => {
            await tx.jobOpening.deleteMany();
            for (const [idx, job] of jobs.entries()) {
                await tx.jobOpening.create({
                    data: { ...job, highlights: job.highlights, sortOrder: idx },
                });
            }
        });
        return { saved: true, count: jobs.length };
    }
    async saveTeam(team) {
        await this.prisma.$transaction(async (tx) => {
            await tx.teamMember.deleteMany();
            for (const [idx, member] of team.entries()) {
                await tx.teamMember.create({ data: { ...member, sortOrder: idx } });
            }
        });
        return { saved: true, count: team.length };
    }
    async saveTestimonials(testimonials) {
        await this.prisma.$transaction(async (tx) => {
            await tx.testimonial.deleteMany();
            for (const [idx, item] of testimonials.entries()) {
                await tx.testimonial.create({ data: { ...item, sortOrder: idx } });
            }
        });
        return { saved: true, count: testimonials.length };
    }
    async saveTimeline(timeline) {
        await this.prisma.$transaction(async (tx) => {
            await tx.statutoryTimelineItem.deleteMany();
            for (const [idx, item] of timeline.entries()) {
                await tx.statutoryTimelineItem.create({
                    data: { ...item, sortOrder: idx },
                });
            }
        });
        return { saved: true, count: timeline.length };
    }
    async saveServices(services) {
        await this.prisma.$transaction(async (tx) => {
            await tx.serviceContent.deleteMany();
            for (const [idx, svc] of services.entries()) {
                await tx.serviceContent.create({
                    data: {
                        id: svc.id,
                        slug: svc.slug,
                        title: svc.title,
                        heroHeadline: svc.heroHeadline ?? null,
                        navTitle: svc.navTitle,
                        tagline: svc.tagline,
                        summary: svc.summary,
                        icon: svc.icon,
                        image: svc.image,
                        highlightStat: svc.highlightStat,
                        intro: svc.intro,
                        offerings: svc.offerings,
                        deliveryProcessTitle: svc.deliveryProcessTitle ?? null,
                        deliveryProcess: svc.deliveryProcess
                            ? svc.deliveryProcess
                            : Prisma.JsonNull,
                        whyChoose: svc.whyChoose,
                        closing: svc.closing,
                        disclosure: svc.disclosure ?? null,
                        ctaLabel: svc.ctaLabel ?? null,
                        faqs: svc.faqs,
                        sortOrder: idx,
                    },
                });
            }
        });
        return { saved: true, count: services.length };
    }
    async saveSettings(settings) {
        await this.prisma.companySetting.upsert({
            where: { id: 1 },
            update: settings,
            create: { id: 1, ...settings },
        });
        return { saved: true, companySettings: settings };
    }
    async resetDefaults() {
        await resetCatalogAndSampleData(this.prisma);
        return getAdminBootstrap(this.prisma);
    }
};
AdminService = __decorate([
    Injectable(),
    __param(0, Inject(PrismaService)),
    __param(1, Inject(MailService)),
    __metadata("design:paramtypes", [PrismaService,
        MailService])
], AdminService);
export { AdminService };
//# sourceMappingURL=admin.service.js.map