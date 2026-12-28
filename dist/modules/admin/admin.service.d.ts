import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service.js';
import { MailService, type EmailNotificationResult } from '../mail/mail.service.js';
import type { CompanySettingsInput, CreateAdminInquiryInput, JobInput, PatchApplicationInput, PatchInquiryInput, ServiceInput, TeamMemberInput, TestimonialInput, TimelineItemInput } from './dto/admin.dto.js';
export declare class AdminService {
    private readonly prisma;
    private readonly mailService;
    constructor(prisma: PrismaService, mailService: MailService);
    getBootstrap(): Promise<{
        inquiries: {
            id: string;
            name: string;
            company: string;
            phone: string;
            email: string;
            service: string;
            headcount: string;
            message: string;
            status: import("@prisma/client").$Enums.InquiryStatus;
            notes: string;
            createdAt: string;
        }[];
        applications: {
            id: string;
            jobId: number;
            jobTitle: string;
            applicantName: string;
            applicantPhone: string;
            applicantEmail: string;
            resumeName: string;
            resumeData: string | null;
            resumeSize: number | null;
            coverNote: string;
            status: import("@prisma/client").$Enums.ApplicationStatus;
            createdAt: string;
        }[];
        jobs: {
            id: number;
            title: string;
            location: string;
            salary: string;
            jobType: string;
            department: string;
            highlights: string[];
        }[];
        team: {
            id: number;
            name: string;
            role: string;
            department: string;
            photo: string;
        }[];
        testimonials: {
            id: number;
            name: string;
            role: string;
            quote: string;
            rating: number;
            tag: string;
        }[];
        statutoryTimeline: {
            day: string;
            title: string;
            detail: string;
            status: string;
        }[];
        services: {
            faqs: Prisma.JsonValue;
            ctaLabel?: string | undefined;
            disclosure?: string | undefined;
            whyChoose: Prisma.JsonValue;
            closing: string;
            deliveryProcess?: string | number | true | Prisma.JsonObject | Prisma.JsonArray | undefined;
            deliveryProcessTitle?: string | undefined;
            navTitle: string;
            tagline: string;
            summary: string;
            icon: string;
            image: string;
            highlightStat: string;
            intro: string;
            offerings: Prisma.JsonValue;
            heroHeadline?: string | undefined;
            id: number;
            slug: string;
            title: string;
        }[];
        companySettings: {
            legalName: string;
            tagline: string;
            email: string;
            salesPhones: string[];
            whatsapp: string;
            whatsappNumberClean: string;
            hours: string;
            address: string;
            footerBlurb: string;
        } | null;
    }>;
    createInquiry(body: CreateAdminInquiryInput): Promise<{
        inquiry: {
            createdAt: string;
            message: string;
            status: import("@prisma/client").$Enums.InquiryStatus;
            id: string;
            email: string;
            name: string;
            updatedAt: Date;
            company: string;
            phone: string;
            service: string;
            headcount: string;
            notes: string;
        };
    }>;
    patchInquiry(id: string, patch: PatchInquiryInput): Promise<{
        inquiry: {
            createdAt: string;
            message: string;
            status: import("@prisma/client").$Enums.InquiryStatus;
            id: string;
            email: string;
            name: string;
            updatedAt: Date;
            company: string;
            phone: string;
            service: string;
            headcount: string;
            notes: string;
        };
    }>;
    deleteInquiry(id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    patchApplication(id: string, body: PatchApplicationInput): Promise<{
        emailNotification?: EmailNotificationResult | undefined;
        application: {
            jobId: number;
            createdAt: string;
            status: import("@prisma/client").$Enums.ApplicationStatus;
            id: string;
            updatedAt: Date;
            jobTitle: string;
            applicantName: string;
            applicantPhone: string;
            applicantEmail: string;
            resumeName: string;
            resumeData: string | null;
            resumeSize: number | null;
            coverNote: string;
        };
    }>;
    deleteApplication(id: string): Promise<{
        deleted: boolean;
        id: string;
    }>;
    saveJobs(jobs: JobInput[]): Promise<{
        saved: boolean;
        count: number;
    }>;
    saveTeam(team: TeamMemberInput[]): Promise<{
        saved: boolean;
        count: number;
    }>;
    saveTestimonials(testimonials: TestimonialInput[]): Promise<{
        saved: boolean;
        count: number;
    }>;
    saveTimeline(timeline: TimelineItemInput[]): Promise<{
        saved: boolean;
        count: number;
    }>;
    saveServices(services: ServiceInput[]): Promise<{
        saved: boolean;
        count: number;
    }>;
    saveSettings(settings: CompanySettingsInput): Promise<{
        saved: boolean;
        companySettings: {
            email: string;
            legalName: string;
            tagline: string;
            salesPhones: string[];
            whatsapp: string;
            whatsappNumberClean: string;
            hours: string;
            address: string;
            footerBlurb: string;
        };
    }>;
    resetDefaults(): Promise<{
        inquiries: {
            id: string;
            name: string;
            company: string;
            phone: string;
            email: string;
            service: string;
            headcount: string;
            message: string;
            status: import("@prisma/client").$Enums.InquiryStatus;
            notes: string;
            createdAt: string;
        }[];
        applications: {
            id: string;
            jobId: number;
            jobTitle: string;
            applicantName: string;
            applicantPhone: string;
            applicantEmail: string;
            resumeName: string;
            resumeData: string | null;
            resumeSize: number | null;
            coverNote: string;
            status: import("@prisma/client").$Enums.ApplicationStatus;
            createdAt: string;
        }[];
        jobs: {
            id: number;
            title: string;
            location: string;
            salary: string;
            jobType: string;
            department: string;
            highlights: string[];
        }[];
        team: {
            id: number;
            name: string;
            role: string;
            department: string;
            photo: string;
        }[];
        testimonials: {
            id: number;
            name: string;
            role: string;
            quote: string;
            rating: number;
            tag: string;
        }[];
        statutoryTimeline: {
            day: string;
            title: string;
            detail: string;
            status: string;
        }[];
        services: {
            faqs: Prisma.JsonValue;
            ctaLabel?: string | undefined;
            disclosure?: string | undefined;
            whyChoose: Prisma.JsonValue;
            closing: string;
            deliveryProcess?: string | number | true | Prisma.JsonObject | Prisma.JsonArray | undefined;
            deliveryProcessTitle?: string | undefined;
            navTitle: string;
            tagline: string;
            summary: string;
            icon: string;
            image: string;
            highlightStat: string;
            intro: string;
            offerings: Prisma.JsonValue;
            heroHeadline?: string | undefined;
            id: number;
            slug: string;
            title: string;
        }[];
        companySettings: {
            legalName: string;
            tagline: string;
            email: string;
            salesPhones: string[];
            whatsapp: string;
            whatsappNumberClean: string;
            hours: string;
            address: string;
            footerBlurb: string;
        } | null;
    }>;
}
