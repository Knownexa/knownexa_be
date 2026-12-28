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
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Inject, Param, Patch, Post, Put, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, } from '@nestjs/swagger';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { AdminService } from './admin.service.js';
import { createAdminInquirySchema, patchApplicationSchema, patchInquirySchema, saveJobsPayloadSchema, saveServicesPayloadSchema, saveSettingsPayloadSchema, saveTeamPayloadSchema, saveTestimonialsPayloadSchema, saveTimelinePayloadSchema, } from './dto/admin.dto.js';
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    getBootstrap() {
        return this.adminService.getBootstrap();
    }
    createInquiry(body) {
        return this.adminService.createInquiry(body);
    }
    patchInquiry(id, patch) {
        return this.adminService.patchInquiry(id, patch);
    }
    deleteInquiry(id) {
        return this.adminService.deleteInquiry(id);
    }
    patchApplication(id, body) {
        return this.adminService.patchApplication(id, body);
    }
    deleteApplication(id) {
        return this.adminService.deleteApplication(id);
    }
    saveJobs(jobs) {
        return this.adminService.saveJobs(jobs);
    }
    saveTeam(team) {
        return this.adminService.saveTeam(team);
    }
    saveTestimonials(testimonials) {
        return this.adminService.saveTestimonials(testimonials);
    }
    saveTimeline(timeline) {
        return this.adminService.saveTimeline(timeline);
    }
    saveServices(services) {
        return this.adminService.saveServices(services);
    }
    saveSettings(settings) {
        return this.adminService.saveSettings(settings);
    }
    resetDefaults() {
        return this.adminService.resetDefaults();
    }
};
__decorate([
    Get('bootstrap'),
    ApiOperation({
        summary: 'Fetch full admin store including inquiries & job applications',
    }),
    ApiResponse({ status: 200, description: 'Full admin snapshot' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getBootstrap", null);
__decorate([
    Post('inquiries'),
    ApiOperation({ summary: 'Create a consultation inquiry from admin console' }),
    __param(0, Body(new ZodValidationPipe(createAdminInquirySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createInquiry", null);
__decorate([
    Patch('inquiries/:id'),
    ApiOperation({ summary: 'Update consultation inquiry status or notes' }),
    __param(0, Param('id')),
    __param(1, Body(new ZodValidationPipe(patchInquirySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "patchInquiry", null);
__decorate([
    Delete('inquiries/:id'),
    ApiOperation({ summary: 'Delete a consultation inquiry' }),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteInquiry", null);
__decorate([
    Patch('applications/:id'),
    ApiOperation({ summary: 'Update job application status' }),
    __param(0, Param('id')),
    __param(1, Body(new ZodValidationPipe(patchApplicationSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "patchApplication", null);
__decorate([
    Delete('applications/:id'),
    ApiOperation({ summary: 'Delete a job application' }),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "deleteApplication", null);
__decorate([
    Put('jobs'),
    ApiOperation({ summary: 'Replace job openings catalog' }),
    __param(0, Body(new ZodValidationPipe(saveJobsPayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveJobs", null);
__decorate([
    Put('team'),
    ApiOperation({ summary: 'Replace leadership/team members' }),
    __param(0, Body(new ZodValidationPipe(saveTeamPayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveTeam", null);
__decorate([
    Put('testimonials'),
    ApiOperation({ summary: 'Replace client testimonials' }),
    __param(0, Body(new ZodValidationPipe(saveTestimonialsPayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveTestimonials", null);
__decorate([
    Put('timeline'),
    ApiOperation({ summary: 'Replace statutory compliance timeline items' }),
    __param(0, Body(new ZodValidationPipe(saveTimelinePayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveTimeline", null);
__decorate([
    Put('services'),
    ApiOperation({ summary: 'Replace practice services content' }),
    __param(0, Body(new ZodValidationPipe(saveServicesPayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveServices", null);
__decorate([
    Put('settings'),
    ApiOperation({ summary: 'Update company contact & profile settings' }),
    __param(0, Body(new ZodValidationPipe(saveSettingsPayloadSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "saveSettings", null);
__decorate([
    Post('reset-defaults'),
    HttpCode(HttpStatus.OK),
    ApiOperation({ summary: 'Reset catalog and sample records to defaults' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "resetDefaults", null);
AdminController = __decorate([
    ApiTags('Admin'),
    ApiBearerAuth(),
    Controller('admin'),
    __param(0, Inject(AdminService)),
    __metadata("design:paramtypes", [AdminService])
], AdminController);
export { AdminController };
//# sourceMappingURL=admin.controller.js.map