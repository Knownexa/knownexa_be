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
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { getPublicBootstrap } from '../../database/prisma/store-serializer.js';
let PublicService = class PublicService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getBootstrap() {
        return getPublicBootstrap(this.prisma);
    }
    async createInquiry(body) {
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
    async createApplication(body) {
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
};
PublicService = __decorate([
    Injectable(),
    __param(0, Inject(PrismaService)),
    __metadata("design:paramtypes", [PrismaService])
], PublicService);
export { PublicService };
//# sourceMappingURL=public.service.js.map