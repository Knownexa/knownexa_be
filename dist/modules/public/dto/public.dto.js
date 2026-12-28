var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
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
export class CreateInquiryDto {
    name;
    company;
    phone;
    email;
    service;
    headcount;
    message;
}
__decorate([
    ApiProperty({ type: String, example: 'Rajesh Verma' }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "name", void 0);
__decorate([
    ApiPropertyOptional({
        type: String,
        example: 'Apex Auto Components Pvt. Ltd.',
    }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "company", void 0);
__decorate([
    ApiProperty({ type: String, example: '+91 98114 22890' }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "phone", void 0);
__decorate([
    ApiPropertyOptional({ type: String, example: 'r.verma@apexauto.in' }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "email", void 0);
__decorate([
    ApiProperty({ type: String, example: 'Factory & Labour Law Compliance' }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "service", void 0);
__decorate([
    ApiPropertyOptional({ type: String, example: '100–499 employees' }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "headcount", void 0);
__decorate([
    ApiPropertyOptional({
        type: String,
        example: 'Need monthly statutory audit compliance.',
    }),
    __metadata("design:type", String)
], CreateInquiryDto.prototype, "message", void 0);
export const createApplicationSchema = z.object({
    jobId: z.number().int().positive(),
    jobTitle: z.string().trim().min(2).max(160),
    applicantName: z.string().trim().min(2, 'Applicant name is required').max(120),
    applicantPhone: z.string().trim().min(6, 'Phone number is required').max(40),
    applicantEmail: z.string().trim().email('Valid email is required'),
    resumeName: z.string().trim().min(1).max(200).optional().default('Resume.pdf'),
    resumeData: z
        .string()
        .max(7_500_000, 'Resume file is too large (max 5 MB)')
        .nullable()
        .optional(),
    resumeSize: z.number().int().nonnegative().nullable().optional(),
    coverNote: z.string().trim().max(3000).optional().default(''),
});
export class CreateApplicationDto {
    jobId;
    jobTitle;
    applicantName;
    applicantPhone;
    applicantEmail;
    resumeName;
    resumeData;
    resumeSize;
    coverNote;
}
__decorate([
    ApiProperty({ type: Number, example: 1 }),
    __metadata("design:type", Number)
], CreateApplicationDto.prototype, "jobId", void 0);
__decorate([
    ApiProperty({ type: String, example: 'Sales Executive' }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "jobTitle", void 0);
__decorate([
    ApiProperty({ type: String, example: 'Aman Tiwari' }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "applicantName", void 0);
__decorate([
    ApiProperty({ type: String, example: '+91 97184 31209' }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "applicantPhone", void 0);
__decorate([
    ApiProperty({ type: String, example: 'aman.tiwari@gmail.com' }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "applicantEmail", void 0);
__decorate([
    ApiPropertyOptional({ type: String, example: 'Resume.pdf' }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "resumeName", void 0);
__decorate([
    ApiPropertyOptional({ type: String, nullable: true }),
    __metadata("design:type", Object)
], CreateApplicationDto.prototype, "resumeData", void 0);
__decorate([
    ApiPropertyOptional({ type: Number, nullable: true }),
    __metadata("design:type", Object)
], CreateApplicationDto.prototype, "resumeSize", void 0);
__decorate([
    ApiPropertyOptional({
        type: String,
        example: '2.5 years of B2B sales experience.',
    }),
    __metadata("design:type", String)
], CreateApplicationDto.prototype, "coverNote", void 0);
//# sourceMappingURL=public.dto.js.map