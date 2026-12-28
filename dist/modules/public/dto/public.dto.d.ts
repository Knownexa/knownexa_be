import { z } from 'zod';
export declare const createInquirySchema: z.ZodObject<{
    name: z.ZodString;
    company: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    phone: z.ZodString;
    email: z.ZodDefault<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>>;
    service: z.ZodString;
    headcount: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    message: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    message: string;
    email: string;
    name: string;
    company: string;
    phone: string;
    service: string;
    headcount: string;
}, {
    name: string;
    phone: string;
    service: string;
    message?: string | undefined;
    email?: string | undefined;
    company?: string | undefined;
    headcount?: string | undefined;
}>;
export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export declare class CreateInquiryDto implements CreateInquiryInput {
    name: string;
    company: string;
    phone: string;
    email: string;
    service: string;
    headcount: string;
    message: string;
}
export declare const createApplicationSchema: z.ZodObject<{
    jobId: z.ZodNumber;
    jobTitle: z.ZodString;
    applicantName: z.ZodString;
    applicantPhone: z.ZodString;
    applicantEmail: z.ZodString;
    resumeName: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    resumeData: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    resumeSize: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    coverNote: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    jobId: number;
    jobTitle: string;
    applicantName: string;
    applicantPhone: string;
    applicantEmail: string;
    resumeName: string;
    coverNote: string;
    resumeData?: string | null | undefined;
    resumeSize?: number | null | undefined;
}, {
    jobId: number;
    jobTitle: string;
    applicantName: string;
    applicantPhone: string;
    applicantEmail: string;
    resumeName?: string | undefined;
    resumeData?: string | null | undefined;
    resumeSize?: number | null | undefined;
    coverNote?: string | undefined;
}>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export declare class CreateApplicationDto implements CreateApplicationInput {
    jobId: number;
    jobTitle: string;
    applicantName: string;
    applicantPhone: string;
    applicantEmail: string;
    resumeName: string;
    resumeData?: string | null;
    resumeSize?: number | null;
    coverNote: string;
}
