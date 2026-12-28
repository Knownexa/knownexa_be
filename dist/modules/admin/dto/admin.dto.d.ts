import { z } from 'zod';
export declare const inquiryStatusSchema: z.ZodEnum<["NEW", "CONTACTED", "PROPOSAL_SENT", "CLOSED"]>;
export declare const applicationStatusSchema: z.ZodEnum<["NEW", "SHORTLISTED", "INTERVIEW", "HIRED", "REJECTED"]>;
export declare const createAdminInquirySchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    company: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    phone: z.ZodString;
    email: z.ZodDefault<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>>;
    service: z.ZodString;
    headcount: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    message: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<["NEW", "CONTACTED", "PROPOSAL_SENT", "CLOSED"]>>>;
    notes: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    message: string;
    status: "NEW" | "PROPOSAL_SENT" | "CONTACTED" | "CLOSED";
    email: string;
    name: string;
    company: string;
    phone: string;
    service: string;
    headcount: string;
    notes: string;
    id?: string | undefined;
}, {
    name: string;
    phone: string;
    service: string;
    message?: string | undefined;
    status?: "NEW" | "PROPOSAL_SENT" | "CONTACTED" | "CLOSED" | undefined;
    id?: string | undefined;
    email?: string | undefined;
    company?: string | undefined;
    headcount?: string | undefined;
    notes?: string | undefined;
}>;
export type CreateAdminInquiryInput = z.infer<typeof createAdminInquirySchema>;
export declare const patchInquirySchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["NEW", "CONTACTED", "PROPOSAL_SENT", "CLOSED"]>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "NEW" | "PROPOSAL_SENT" | "CONTACTED" | "CLOSED" | undefined;
    notes?: string | undefined;
}, {
    status?: "NEW" | "PROPOSAL_SENT" | "CONTACTED" | "CLOSED" | undefined;
    notes?: string | undefined;
}>;
export type PatchInquiryInput = z.infer<typeof patchInquirySchema>;
export declare const patchApplicationSchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["NEW", "SHORTLISTED", "INTERVIEW", "HIRED", "REJECTED"]>>;
    resumeName: z.ZodOptional<z.ZodString>;
    resumeData: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    resumeSize: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    status?: "NEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined;
    resumeName?: string | undefined;
    resumeData?: string | null | undefined;
    resumeSize?: number | null | undefined;
}, {
    status?: "NEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined;
    resumeName?: string | undefined;
    resumeData?: string | null | undefined;
    resumeSize?: number | null | undefined;
}>;
export type PatchApplicationInput = z.infer<typeof patchApplicationSchema>;
export declare const jobSchema: z.ZodObject<{
    id: z.ZodNumber;
    title: z.ZodString;
    location: z.ZodString;
    salary: z.ZodString;
    jobType: z.ZodString;
    department: z.ZodString;
    highlights: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
}, {
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
}>;
export declare const saveJobsPayloadSchema: z.ZodEffects<z.ZodArray<z.ZodObject<{
    id: z.ZodNumber;
    title: z.ZodString;
    location: z.ZodString;
    salary: z.ZodString;
    jobType: z.ZodString;
    department: z.ZodString;
    highlights: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
}, {
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
}>, "many">, {
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
}[], unknown>;
export type JobInput = z.infer<typeof jobSchema>;
export declare const teamMemberSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodString;
    role: z.ZodString;
    department: z.ZodString;
    photo: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
}, {
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
}>;
export declare const saveTeamPayloadSchema: z.ZodEffects<z.ZodArray<z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodString;
    role: z.ZodString;
    department: z.ZodString;
    photo: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
}, {
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
}>, "many">, {
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
}[], unknown>;
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export declare const testimonialSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodString;
    role: z.ZodString;
    quote: z.ZodString;
    rating: z.ZodNumber;
    tag: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
}, {
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
}>;
export declare const saveTestimonialsPayloadSchema: z.ZodEffects<z.ZodArray<z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodString;
    role: z.ZodString;
    quote: z.ZodString;
    rating: z.ZodNumber;
    tag: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
}, {
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
}>, "many">, {
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
}[], unknown>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export declare const timelineItemSchema: z.ZodObject<{
    day: z.ZodString;
    title: z.ZodString;
    detail: z.ZodString;
    status: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    title: string;
    day: string;
    detail: string;
}, {
    status: string;
    title: string;
    day: string;
    detail: string;
}>;
export declare const saveTimelinePayloadSchema: z.ZodEffects<z.ZodArray<z.ZodObject<{
    day: z.ZodString;
    title: z.ZodString;
    detail: z.ZodString;
    status: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: string;
    title: string;
    day: string;
    detail: string;
}, {
    status: string;
    title: string;
    day: string;
    detail: string;
}>, "many">, {
    status: string;
    title: string;
    day: string;
    detail: string;
}[], unknown>;
export type TimelineItemInput = z.infer<typeof timelineItemSchema>;
export declare const serviceSchema: z.ZodObject<{
    id: z.ZodNumber;
    slug: z.ZodString;
    title: z.ZodString;
    heroHeadline: z.ZodOptional<z.ZodString>;
    navTitle: z.ZodString;
    tagline: z.ZodString;
    summary: z.ZodString;
    icon: z.ZodString;
    image: z.ZodString;
    highlightStat: z.ZodString;
    intro: z.ZodString;
    offerings: z.ZodArray<z.ZodUnknown, "many">;
    deliveryProcessTitle: z.ZodOptional<z.ZodString>;
    deliveryProcess: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    whyChoose: z.ZodArray<z.ZodUnknown, "many">;
    closing: z.ZodString;
    disclosure: z.ZodOptional<z.ZodString>;
    ctaLabel: z.ZodOptional<z.ZodString>;
    faqs: z.ZodArray<z.ZodUnknown, "many">;
}, "strip", z.ZodTypeAny, {
    summary: string;
    id: number;
    tagline: string;
    slug: string;
    title: string;
    navTitle: string;
    icon: string;
    image: string;
    highlightStat: string;
    intro: string;
    offerings: unknown[];
    whyChoose: unknown[];
    closing: string;
    faqs: unknown[];
    heroHeadline?: string | undefined;
    deliveryProcessTitle?: string | undefined;
    deliveryProcess?: string[] | undefined;
    disclosure?: string | undefined;
    ctaLabel?: string | undefined;
}, {
    summary: string;
    id: number;
    tagline: string;
    slug: string;
    title: string;
    navTitle: string;
    icon: string;
    image: string;
    highlightStat: string;
    intro: string;
    offerings: unknown[];
    whyChoose: unknown[];
    closing: string;
    faqs: unknown[];
    heroHeadline?: string | undefined;
    deliveryProcessTitle?: string | undefined;
    deliveryProcess?: string[] | undefined;
    disclosure?: string | undefined;
    ctaLabel?: string | undefined;
}>;
export declare const saveServicesPayloadSchema: z.ZodEffects<z.ZodArray<z.ZodObject<{
    id: z.ZodNumber;
    slug: z.ZodString;
    title: z.ZodString;
    heroHeadline: z.ZodOptional<z.ZodString>;
    navTitle: z.ZodString;
    tagline: z.ZodString;
    summary: z.ZodString;
    icon: z.ZodString;
    image: z.ZodString;
    highlightStat: z.ZodString;
    intro: z.ZodString;
    offerings: z.ZodArray<z.ZodUnknown, "many">;
    deliveryProcessTitle: z.ZodOptional<z.ZodString>;
    deliveryProcess: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    whyChoose: z.ZodArray<z.ZodUnknown, "many">;
    closing: z.ZodString;
    disclosure: z.ZodOptional<z.ZodString>;
    ctaLabel: z.ZodOptional<z.ZodString>;
    faqs: z.ZodArray<z.ZodUnknown, "many">;
}, "strip", z.ZodTypeAny, {
    summary: string;
    id: number;
    tagline: string;
    slug: string;
    title: string;
    navTitle: string;
    icon: string;
    image: string;
    highlightStat: string;
    intro: string;
    offerings: unknown[];
    whyChoose: unknown[];
    closing: string;
    faqs: unknown[];
    heroHeadline?: string | undefined;
    deliveryProcessTitle?: string | undefined;
    deliveryProcess?: string[] | undefined;
    disclosure?: string | undefined;
    ctaLabel?: string | undefined;
}, {
    summary: string;
    id: number;
    tagline: string;
    slug: string;
    title: string;
    navTitle: string;
    icon: string;
    image: string;
    highlightStat: string;
    intro: string;
    offerings: unknown[];
    whyChoose: unknown[];
    closing: string;
    faqs: unknown[];
    heroHeadline?: string | undefined;
    deliveryProcessTitle?: string | undefined;
    deliveryProcess?: string[] | undefined;
    disclosure?: string | undefined;
    ctaLabel?: string | undefined;
}>, "many">, {
    summary: string;
    id: number;
    tagline: string;
    slug: string;
    title: string;
    navTitle: string;
    icon: string;
    image: string;
    highlightStat: string;
    intro: string;
    offerings: unknown[];
    whyChoose: unknown[];
    closing: string;
    faqs: unknown[];
    heroHeadline?: string | undefined;
    deliveryProcessTitle?: string | undefined;
    deliveryProcess?: string[] | undefined;
    disclosure?: string | undefined;
    ctaLabel?: string | undefined;
}[], unknown>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export declare const companySettingsSchema: z.ZodObject<{
    legalName: z.ZodString;
    tagline: z.ZodString;
    email: z.ZodString;
    salesPhones: z.ZodArray<z.ZodString, "many">;
    whatsapp: z.ZodString;
    whatsappNumberClean: z.ZodString;
    hours: z.ZodString;
    address: z.ZodString;
    footerBlurb: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    legalName: string;
    tagline: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
}, {
    email: string;
    legalName: string;
    tagline: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
}>;
export declare const saveSettingsPayloadSchema: z.ZodEffects<z.ZodObject<{
    legalName: z.ZodString;
    tagline: z.ZodString;
    email: z.ZodString;
    salesPhones: z.ZodArray<z.ZodString, "many">;
    whatsapp: z.ZodString;
    whatsappNumberClean: z.ZodString;
    hours: z.ZodString;
    address: z.ZodString;
    footerBlurb: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    legalName: string;
    tagline: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
}, {
    email: string;
    legalName: string;
    tagline: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
}>, {
    email: string;
    legalName: string;
    tagline: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
}, unknown>;
export type CompanySettingsInput = z.infer<typeof companySettingsSchema>;
