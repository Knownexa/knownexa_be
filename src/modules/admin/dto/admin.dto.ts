import { z } from 'zod';
import {
  isSafeAssetUrl,
  isSafeResumeFilename,
  isValidResumeDataUrl,
} from '../../../common/utils/upload-validation.js';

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

export type CreateAdminInquiryInput = z.infer<typeof createAdminInquirySchema>;

export const patchInquirySchema = z.object({
  status: inquiryStatusSchema.optional(),
  notes: z.string().max(2000).optional(),
});

export type PatchInquiryInput = z.infer<typeof patchInquirySchema>;

export const patchApplicationSchema = z.object({
  status: applicationStatusSchema.optional(),
  resumeName: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((name) => isSafeResumeFilename(name, true), {
      message: 'Invalid resume filename or unsupported extension.',
    })
    .optional(),
  resumeData: z
    .string()
    .max(7_500_000)
    .refine((val) => isValidResumeDataUrl(val, { allowImages: true }), {
      message: 'Invalid or unsupported resume file payload.',
    })
    .nullable()
    .optional(),
  resumeSize: z.number().int().nonnegative().nullable().optional(),
});

export type PatchApplicationInput = z.infer<typeof patchApplicationSchema>;

export const jobSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  location: z.string().trim().min(1),
  salary: z.string().trim().min(1),
  jobType: z.string().trim().min(1),
  department: z.string().trim().min(1),
  highlights: z.array(z.string()),
});

export const saveJobsPayloadSchema = z.preprocess(
  (val) =>
    val && typeof val === 'object' && !Array.isArray(val) && 'jobs' in val
      ? (val as { jobs: unknown }).jobs
      : val,
  z.array(jobSchema).max(200),
);

export type JobInput = z.infer<typeof jobSchema>;

export const teamMemberSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1),
  role: z.string().trim().min(1),
  department: z.string().trim().min(1),
  photo: z
    .string()
    .trim()
    .min(1)
    .refine(isSafeAssetUrl, { message: 'Invalid team member photo URL' }),
});

export const saveTeamPayloadSchema = z.preprocess(
  (val) =>
    val && typeof val === 'object' && !Array.isArray(val) && 'team' in val
      ? (val as { team: unknown }).team
      : val,
  z.array(teamMemberSchema).max(200),
);

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

export const testimonialSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1),
  role: z.string().trim().min(1),
  quote: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5),
  tag: z.string().trim().min(1),
});

export const saveTestimonialsPayloadSchema = z.preprocess(
  (val) =>
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'testimonials' in val
      ? (val as { testimonials: unknown }).testimonials
      : val,
  z.array(testimonialSchema),
);

export type TestimonialInput = z.infer<typeof testimonialSchema>;

export const timelineItemSchema = z.object({
  day: z.string().trim().min(1),
  title: z.string().trim().min(1),
  detail: z.string().trim().min(1),
  status: z.string().trim().min(1),
});

export const saveTimelinePayloadSchema = z.preprocess(
  (val) =>
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'statutoryTimeline' in val
      ? (val as { statutoryTimeline: unknown }).statutoryTimeline
      : val,
  z.array(timelineItemSchema),
);

export type TimelineItemInput = z.infer<typeof timelineItemSchema>;

export const serviceSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  heroHeadline: z.string().optional(),
  navTitle: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  icon: z.string().trim().min(1),
  image: z
    .string()
    .trim()
    .min(1)
    .refine(isSafeAssetUrl, { message: 'Invalid service image URL' }),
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

export const saveServicesPayloadSchema = z.preprocess(
  (val) =>
    val && typeof val === 'object' && !Array.isArray(val) && 'services' in val
      ? (val as { services: unknown }).services
      : val,
  z.array(serviceSchema),
);

export type ServiceInput = z.infer<typeof serviceSchema>;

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

export const saveSettingsPayloadSchema = z.preprocess(
  (val) =>
    val &&
    typeof val === 'object' &&
    !Array.isArray(val) &&
    'companySettings' in val
      ? (val as { companySettings: unknown }).companySettings
      : val,
  companySettingsSchema,
);

export type CompanySettingsInput = z.infer<typeof companySettingsSchema>;
