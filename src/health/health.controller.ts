import { Controller, Get, HttpStatus, Inject, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator.js';
import { PrismaService } from '../database/prisma/prisma.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Database and service health check' })
  @ApiResponse({ status: 200, description: 'Healthy' })
  @ApiResponse({ status: 503, description: 'Database unavailable' })
  async check(@Res({ passthrough: true }) res: Response) {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        service: 'knownexa_BE',
        db: 'connected',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
      const isProd = process.env.NODE_ENV === 'production';
      return {
        status: 'degraded',
        service: 'knownexa_BE',
        db: 'disconnected',
        error: isProd
          ? 'Database connection unavailable'
          : err instanceof Error
            ? err.message
            : 'Database check failed',
      };
    }
  }
}
