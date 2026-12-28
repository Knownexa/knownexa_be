import { type CreateApplicationInput, type CreateInquiryInput } from './dto/public.dto.js';
import { PublicService } from './public.service.js';
export declare class PublicController {
    private readonly publicService;
    constructor(publicService: PublicService);
    getBootstrap(): Promise<{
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
    createInquiry(body: CreateInquiryInput): Promise<{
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
    createApplication(body: CreateApplicationInput): Promise<{
        application: {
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
        };
    }>;
}
