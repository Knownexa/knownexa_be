import type { Response } from 'express';
import { PrismaService } from '../database/prisma/prisma.service.js';
export declare class HealthController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    check(res: Response): Promise<{
        status: string;
        service: string;
        db: string;
        timestamp: string;
        error?: undefined;
    } | {
        status: string;
        service: string;
        db: string;
        error: string;
        timestamp?: undefined;
    }>;
}
