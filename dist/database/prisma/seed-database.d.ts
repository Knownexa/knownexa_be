import { type PrismaClient } from '@prisma/client';
export interface AdminSeedOptions {
    email?: string;
    password?: string;
    name?: string;
}
interface DefaultCatalog {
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
    };
    services: Array<{
        id: number;
        slug: string;
        title: string;
        heroHeadline?: string;
        navTitle: string;
        tagline: string;
        summary: string;
        icon: string;
        image: string;
        highlightStat: string;
        intro: string;
        offerings: unknown;
        deliveryProcessTitle?: string;
        deliveryProcess?: unknown;
        whyChoose: unknown;
        closing: string;
        disclosure?: string;
        ctaLabel?: string;
        faqs: unknown;
    }>;
    jobs: Array<{
        id: number;
        title: string;
        location: string;
        salary: string;
        jobType: string;
        department: string;
        highlights: string[];
    }>;
    team: Array<{
        id: number;
        name: string;
        role: string;
        department: string;
        photo: string;
    }>;
    testimonials: Array<{
        id: number;
        name: string;
        role: string;
        quote: string;
        rating: number;
        tag: string;
    }>;
    statutoryTimeline: Array<{
        day: string;
        title: string;
        detail: string;
        status: string;
    }>;
}
export declare function loadDefaultCatalog(): DefaultCatalog;
export declare function ensureAdminSeeded(prisma: PrismaClient, options?: AdminSeedOptions): Promise<void>;
export declare function resetCatalogAndSampleData(prisma: PrismaClient, adminOptions?: AdminSeedOptions): Promise<void>;
export {};
