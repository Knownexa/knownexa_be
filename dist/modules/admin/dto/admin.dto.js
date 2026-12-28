import { z } from 'zod';
export const inquiryStatusSchema = z.enum([
    'NEW',
    'CONTACTED',
    'PROPOSAL_SENT',
    'CLOSED',
]);
export const applicationStatusSchema = z.enum([
    'NEW',
    'SHORTLISTED',
    'INTERVIEW',
    'HIRED',
    'REJECTED',
]);
export const createAdminInquirySchema = z.object({
    id: z.string().optional(),
    name: z.string().trim().min(2).max(120),
    company: z.string().trim().max(160).optional().default(''),
    phone: z.string().trim().min(6).max(40),
    email: z.string().trim().email().or(z.literal('')).optional().default(''),
    service: z.string().trim().min(2).max(160),
    headcount: z.string().trim().max(80).optional().default('20–99 employees'),
    message: z.string().trim().max(3000).optional().default(''),
    status: inquiryStatusSchema.optional().default('NEW'),
    notes: z.string().trim().max(2000).optional().default(''),
});
export const patchInquirySchema = z.object({
    status: inquiryStatusSchema.optional(),
    notes: z.string().max(2000).optional(),
});
export const patchApplicationSchema = z.object({
    status: applicationStatusSchema.optional(),
    resumeName: z.string().trim().min(1).max(200).optional(),
    resumeData: z.string().max(7_500_000).nullable().optional(),
    resumeSize: z.number().int().nonnegative().nullable().optional(),
});
export const jobSchema = z.object({
    id: z.number().int().positive(),
    title: z.string().trim().min(1),
    location: z.string().trim().min(1),
    salary: z.string().trim().min(1),
    jobType: z.string().trim().min(1),
    department: z.string().trim().min(1),
    highlights: z.array(z.string()),
});
export const saveJobsPayloadSchema = z.preprocess((val) => val && typeof val === 'object' && !Array.isArray(val) && 'jobs' in val
    ? val.jobs
    : val, z.array(jobSchema));
export const teamMemberSchema = z.object({
    id: z.number().int().positive(),
    name: z.string().trim().min(1),
    role: z.string().trim().min(1),
    department: z.string().trim().min(1),
    photo: z.string().trim().min(1),
});
export const saveTeamPayloadSchema = z.preprocess((val) => val && typeof val === 'object' && !Array.isArray(val) && 'team' in val
    ? val.team
    : val, z.array(teamMemberSchema));
export const testimonialSchema = z.object({
    id: z.number().int().positive(),
    name: z.string().trim().min(1),
    role: z.string().trim().min(1),
    quote: z.string().trim().min(1),
    rating: z.number().int().min(1).max(5),
    tag: z.string().trim().min(1),
});
export const saveTestimonialsPayloadSchema = z.preprocess((val) => val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'testimonials' in val
    ? val.testimonials
    : val, z.array(testimonialSchema));
export const timelineItemSchema = z.object({
    day: z.string().trim().min(1),
    title: z.string().trim().min(1),
    detail: z.string().trim().min(1),
    status: z.string().trim().min(1),
});
export const saveTimelinePayloadSchema = z.preprocess((val) => val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'statutoryTimeline' in val
    ? val.statutoryTimeline
    : val, z.array(timelineItemSchema));
export const serviceSchema = z.object({
    id: z.number().int().positive(),
    slug: z.string().trim().min(1),
    title: z.string().trim().min(1),
    heroHeadline: z.string().optional(),
    navTitle: z.string().trim().min(1),
    tagline: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    icon: z.string().trim().min(1),
    image: z.string().trim().min(1),
    highlightStat: z.string().trim().min(1),
    intro: z.string().trim().min(1),
    offerings: z.array(z.unknown()),
    deliveryProcessTitle: z.string().optional(),
    deliveryProcess: z.array(z.string()).optional(),
    whyChoose: z.array(z.unknown()),
    closing: z.string(),
    disclosure: z.string().optional(),
    ctaLabel: z.string().optional(),
    faqs: z.array(z.unknown()),
});
export const saveServicesPayloadSchema = z.preprocess((val) => val && typeof val === 'object' && !Array.isArray(val) && 'services' in val
    ? val.services
    : val, z.array(serviceSchema));
export const companySettingsSchema = z.object({
    legalName: z.string().trim().min(2),
    tagline: z.string().trim().min(2),
    email: z.string().trim().email(),
    salesPhones: z.array(z.string().trim().min(1)).min(1),
    whatsapp: z.string().trim().min(1),
    whatsappNumberClean: z.string().trim().min(6),
    hours: z.string().trim().min(2),
    address: z.string().trim().min(4),
    footerBlurb: z.string().trim().min(4),
});
export const saveSettingsPayloadSchema = z.preprocess((val) => val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'companySettings' in val
    ? val.companySettings
    : val, companySettingsSchema);
//# sourceMappingURL=admin.dto.js.map