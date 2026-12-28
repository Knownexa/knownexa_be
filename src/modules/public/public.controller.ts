import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import {
  CreateApplicationDto,
  createApplicationSchema,
  type CreateApplicationInput,
  CreateInquiryDto,
  createInquirySchema,
  type CreateInquiryInput,
} from './dto/public.dto.js';
import { PublicService } from './public.service.js';

@ApiTags('Public')
@Controller()
export class PublicController {
  constructor(
    @Inject(PublicService) private readonly publicService: PublicService,
  ) {}

  @Public()
  @Get('public/bootstrap')
  @ApiOperation({
    summary:
      'Fetch public services, jobs, team, testimonials, timeline, and company settings',
  })
  @ApiResponse({ status: 200, description: 'Public store snapshot' })
  getBootstrap() {
    return this.publicService.getBootstrap();
  }

  @Public()
  @Post('inquiries')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 120, ttl: 900_000 } })
  @ApiOperation({ summary: 'Submit a client consultation inquiry' })
  @ApiBody({ type: CreateInquiryDto })
  @ApiResponse({ status: 201, description: 'Inquiry saved' })
  createInquiry(
    @Body(new ZodValidationPipe(createInquirySchema)) body: CreateInquiryInput,
  ) {
    return this.publicService.createInquiry(body);
  }

  @Public()
  @Post('applications')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 120, ttl: 900_000 } })
  @ApiOperation({ summary: 'Submit a job application' })
  @ApiBody({ type: CreateApplicationDto })
  @ApiResponse({ status: 201, description: 'Application saved' })
  createApplication(
    @Body(new ZodValidationPipe(createApplicationSchema))
    body: CreateApplicationInput,
  ) {
    return this.publicService.createApplication(body);
  }
}
