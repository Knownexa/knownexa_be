import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
import {
  isSafeResumeFilename,
  isValidResumeDataUrl,
} from '../../../common/utils/upload-validation.js';

export const createInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  company: z.string().trim().max(160).optional().default(''),
  phone: z.string().trim().min(6, 'Phone number is required').max(40),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .or(z.literal(''))
    .optional()
    .default(''),
  service: z.string().trim().min(2, 'Service selection is required').max(160),
  headcount: z.string().trim().max(80).optional().default('20–99 employees'),
  message: z.string().trim().max(3000).optional().default(''),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;

export class CreateInquiryDto implements CreateInquiryInput {
  @ApiProperty({ type: String, example: 'Rajesh Verma' })
  name!: string;

  @ApiPropertyOptional({
    type: String,
    example: 'Apex Auto Components Pvt. Ltd.',
  })
  company!: string;

  @ApiProperty({ type: String, example: '+91 98114 22890' })
  phone!: string;

  @ApiPropertyOptional({ type: String, example: 'r.verma@apexauto.in' })
  email!: string;

  @ApiProperty({ type: String, example: 'Factory & Labour Law Compliance' })
  service!: string;

  @ApiPropertyOptional({ type: String, example: '100–499 employees' })
  headcount!: string;

  @ApiPropertyOptional({
    type: String,
    example: 'Need monthly statutory audit compliance.',
  })
  message!: string;
}

export const createApplicationSchema = z.object({
  jobId: z.number().int().positive(),
  jobTitle: z.string().trim().min(2).max(160),
  applicantName: z.string().trim().min(2, 'Applicant name is required').max(120),
  applicantPhone: z.string().trim().min(6, 'Phone number is required').max(40),
  applicantEmail: z.string().trim().email('Valid email is required'),
  resumeName: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((name) => isSafeResumeFilename(name, false), {
      message: 'Resume filename must have a valid .pdf, .doc, or .docx extension.',
    })
    .optional()
    .default('Resume.pdf'),
  resumeData: z
    .string()
    .max(7_500_000, 'Resume file is too large (max 5 MB)')
    .refine((val) => isValidResumeDataUrl(val, { allowImages: false }), {
      message: 'Invalid or unsupported resume file payload (PDF, DOC, or DOCX only).',
    })
    .nullable()
    .optional(),
  resumeSize: z.number().int().nonnegative().nullable().optional(),
  coverNote: z.string().trim().max(3000).optional().default(''),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;

export class CreateApplicationDto implements CreateApplicationInput {
  @ApiProperty({ type: Number, example: 1 })
  jobId!: number;

  @ApiProperty({ type: String, example: 'Sales Executive' })
  jobTitle!: string;

  @ApiProperty({ type: String, example: 'Aman Tiwari' })
  applicantName!: string;

  @ApiProperty({ type: String, example: '+91 97184 31209' })
  applicantPhone!: string;

  @ApiProperty({ type: String, example: 'aman.tiwari@gmail.com' })
  applicantEmail!: string;

  @ApiPropertyOptional({ type: String, example: 'Resume.pdf' })
  resumeName!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  resumeData?: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true })
  resumeSize?: number | null;

  @ApiPropertyOptional({
    type: String,
    example: '2.5 years of B2B sales experience.',
  })
  coverNote!: string;
}
