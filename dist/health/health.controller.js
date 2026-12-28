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
import { Controller, Get, HttpStatus, Inject, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator.js';
import { PrismaService } from '../database/prisma/prisma.service.js';
let HealthController = class HealthController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async check(res) {
        try {
            await this.prisma.$queryRaw `SELECT 1`;
            return {
                status: 'ok',
                service: 'knownexa_BE',
                db: 'connected',
                timestamp: new Date().toISOString(),
            };
        }
        catch (err) {
            res.status(HttpStatus.SERVICE_UNAVAILABLE);
            return {
                status: 'degraded',
                service: 'knownexa_BE',
                db: 'disconnected',
                error: err instanceof Error ? err.message : 'Database check failed',
            };
        }
    }
};
__decorate([
    Public(),
    Get(),
    ApiOperation({ summary: 'Database and service health check' }),
    ApiResponse({ status: 200, description: 'Healthy' }),
    ApiResponse({ status: 503, description: 'Database unavailable' }),
    __param(0, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "check", null);
HealthController = __decorate([
    ApiTags('Health'),
    Controller('health'),
    __param(0, Inject(PrismaService)),
    __metadata("design:paramtypes", [PrismaService])
], HealthController);
export { HealthController };
//# sourceMappingURL=health.controller.js.map