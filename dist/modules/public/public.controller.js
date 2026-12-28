var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { CreateApplicationDto, createApplicationSchema, CreateInquiryDto, createInquirySchema, } from './dto/public.dto.js';
import { PublicService } from './public.service.js';
let PublicController = class PublicController {
    publicService;
    constructor(publicService) {
        this.publicService = publicService;
    }
    getBootstrap() {
        return this.publicService.getBootstrap();
    }
    createInquiry(body) {
        return this.publicService.createInquiry(body);
    }
    createApplication(body) {
        return this.publicService.createApplication(body);
    }
};
__decorate([
    Public(),
    Get('public/bootstrap'),
    ApiOperation({
        summary: 'Fetch public services, jobs, team, testimonials, timeline, and company settings',
    }),
    ApiResponse({ status: 200, description: 'Public store snapshot' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "getBootstrap", null);
__decorate([
    Public(),
    Post('inquiries'),
    UseGuards(ThrottlerGuard),
    Throttle({ default: { limit: 120, ttl: 900_000 } }),
    ApiOperation({ summary: 'Submit a client consultation inquiry' }),
    ApiBody({ type: CreateInquiryDto }),
    ApiResponse({ status: 201, description: 'Inquiry saved' }),
    __param(0, Body(new ZodValidationPipe(createInquirySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "createInquiry", null);
__decorate([
    Public(),
    Post('applications'),
    UseGuards(ThrottlerGuard),
    Throttle({ default: { limit: 120, ttl: 900_000 } }),
    ApiOperation({ summary: 'Submit a job application' }),
    ApiBody({ type: CreateApplicationDto }),
    ApiResponse({ status: 201, description: 'Application saved' }),
    __param(0, Body(new ZodValidationPipe(createApplicationSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PublicController.prototype, "createApplication", null);
PublicController = __decorate([
    ApiTags('Public'),
    Controller(),
    __param(0, Inject(PublicService)),
    __metadata("design:paramtypes", [PublicService])
], PublicController);
export { PublicController };
//# sourceMappingURL=public.controller.js.map