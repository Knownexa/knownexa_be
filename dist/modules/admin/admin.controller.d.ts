import { AdminService } from './admin.service.js';
import { type CompanySettingsInput, type CreateAdminInquiryInput, type JobInput, type PatchApplicationInput, type PatchInquiryInput, type ServiceInput, type TeamMemberInput, type TestimonialInput, type TimelineItemInput } from './dto/admin.dto.js';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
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
            faqs: import("@prisma/client/runtime/library").JsonValue;
            ctaLabel?: string | undefined;
            disclosure?: string | undefined;
            whyChoose: import("@prisma/client/runtime/library").JsonValue;
            closing: string;
            deliveryProcess?: string | number | true | import("@prisma/client/runtime/library").JsonObject | import("@prisma/client/runtime/library").JsonArray | undefined;
            deliveryProcessTitle?: string | undefined;
            navTitle: string;
            tagline: string;
            summary: string;
            icon: string;
            image: string;
            highlightStat: string;
            intro: string;
            offerings: import("@prisma/client/runtime/library").JsonValue;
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
        emailNotification?: import("../mail/mail.service.js").EmailNotificationResult | undefined;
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
            faqs: import("@prisma/client/runtime/library").JsonValue;
            ctaLabel?: string | undefined;
            disclosure?: string | undefined;
            whyChoose: import("@prisma/client/runtime/library").JsonValue;
            closing: string;
            deliveryProcess?: string | number | true | import("@prisma/client/runtime/library").JsonObject | import("@prisma/client/runtime/library").JsonArray | undefined;
            deliveryProcessTitle?: string | undefined;
            navTitle: string;
            tagline: string;
            summary: string;
            icon: string;
            image: string;
            highlightStat: string;
            intro: string;
            offerings: import("@prisma/client/runtime/library").JsonValue;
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
