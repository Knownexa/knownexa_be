import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminRoleGuard } from '../../common/guards/admin-role.guard.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { AdminService } from './admin.service.js';
import {
  type CompanySettingsInput,
  type CreateAdminInquiryInput,
  createAdminInquirySchema,
  type JobInput,
  type PatchApplicationInput,
  patchApplicationSchema,
  type PatchInquiryInput,
  patchInquirySchema,
  saveJobsPayloadSchema,
  saveServicesPayloadSchema,
  saveSettingsPayloadSchema,
  saveTeamPayloadSchema,
  saveTestimonialsPayloadSchema,
  saveTimelinePayloadSchema,
  type ServiceInput,
  type TeamMemberInput,
  type TestimonialInput,
  type TimelineItemInput,
} from './dto/admin.dto.js';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(AdminRoleGuard)
@Controller('admin')
export class AdminController {
  constructor(
    @Inject(AdminService) private readonly adminService: AdminService,
  ) {}

  @Get('bootstrap')
  @ApiOperation({
    summary: 'Fetch full admin store including inquiries & job applications',
  })
  @ApiResponse({ status: 200, description: 'Full admin snapshot' })
  getBootstrap() {
    return this.adminService.getBootstrap();
  }

  @Post('inquiries')
  @ApiOperation({ summary: 'Create a consultation inquiry from admin console' })
  createInquiry(
    @Body(new ZodValidationPipe(createAdminInquirySchema))
    body: CreateAdminInquiryInput,
  ) {
    return this.adminService.createInquiry(body);
  }

  @Patch('inquiries/:id')
  @ApiOperation({ summary: 'Update consultation inquiry status or notes' })
  patchInquiry(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(patchInquirySchema)) patch: PatchInquiryInput,
  ) {
    return this.adminService.patchInquiry(id, patch);
  }

  @Delete('inquiries/:id')
  @ApiOperation({ summary: 'Delete a consultation inquiry' })
  deleteInquiry(@Param('id') id: string) {
    return this.adminService.deleteInquiry(id);
  }

  @Patch('applications/:id')
  @ApiOperation({ summary: 'Update job application status' })
  patchApplication(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(patchApplicationSchema))
    body: PatchApplicationInput,
  ) {
    return this.adminService.patchApplication(id, body);
  }

  @Delete('applications/:id')
  @ApiOperation({ summary: 'Delete a job application' })
  deleteApplication(@Param('id') id: string) {
    return this.adminService.deleteApplication(id);
  }

  @Put('jobs')
  @ApiOperation({ summary: 'Replace job openings catalog' })
  saveJobs(
    @Body(new ZodValidationPipe(saveJobsPayloadSchema)) jobs: JobInput[],
  ) {
    return this.adminService.saveJobs(jobs);
  }

  @Put('team')
  @ApiOperation({ summary: 'Replace leadership/team members' })
  saveTeam(
    @Body(new ZodValidationPipe(saveTeamPayloadSchema)) team: TeamMemberInput[],
  ) {
    return this.adminService.saveTeam(team);
  }

  @Put('testimonials')
  @ApiOperation({ summary: 'Replace client testimonials' })
  saveTestimonials(
    @Body(new ZodValidationPipe(saveTestimonialsPayloadSchema))
    testimonials: TestimonialInput[],
  ) {
    return this.adminService.saveTestimonials(testimonials);
  }

  @Put('timeline')
  @ApiOperation({ summary: 'Replace statutory compliance timeline items' })
  saveTimeline(
    @Body(new ZodValidationPipe(saveTimelinePayloadSchema))
    timeline: TimelineItemInput[],
  ) {
    return this.adminService.saveTimeline(timeline);
  }

  @Put('services')
  @ApiOperation({ summary: 'Replace practice services content' })
  saveServices(
    @Body(new ZodValidationPipe(saveServicesPayloadSchema))
    services: ServiceInput[],
  ) {
    return this.adminService.saveServices(services);
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update company contact & profile settings' })
  saveSettings(
    @Body(new ZodValidationPipe(saveSettingsPayloadSchema))
    settings: CompanySettingsInput,
  ) {
    return this.adminService.saveSettings(settings);
  }

  @Post('reset-defaults')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset catalog and sample records to defaults' })
  resetDefaults() {
    return this.adminService.resetDefaults();
  }
}
