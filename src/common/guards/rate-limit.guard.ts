import {
  Inject,
  Injectable,
  HttpException,
  HttpStatus,
  SetMetadata,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  limit: number;
  ttlMs: number;
}

export const RATE_LIMIT_KEY = 'knownexa:rate_limit';

export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);

const DEFAULT_LIMIT = 30;
const DEFAULT_TTL_MS = 15 * 60 * 1000;

function extractClientIp(req: Request): string {
  const behindTrustedProxy =
    process.env.VERCEL === '1' || process.env.TRUST_PROXY === 'true';

  if (behindTrustedProxy) {
    const vercelIp = req.headers['x-vercel-forwarded-for'];
    if (typeof vercelIp === 'string' && vercelIp.trim()) {
      return vercelIp.split(',')[0].trim();
    }
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim()) {
      return realIp.trim();
    }
    if (req.ip) return req.ip;
  }

  return req.socket?.remoteAddress || req.ip || 'unknown';
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();

  constructor(@Inject(Reflector) private readonly reflector?: Reflector) {}

  private consumeBucket(key: string, limit: number, ttlMs: number): void {
    const now = Date.now();
    const existing = this.buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      if (this.buckets.size > 5000) {
        this.buckets.clear();
      }
      this.buckets.set(key, { count: 1, resetAt: now + ttlMs });
      return;
    }

    if (existing.count >= limit) {
      throw new HttpException(
        'Too many requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    existing.count += 1;
  }

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const options = this.reflector?.getAllAndOverride<RateLimitOptions>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );
    const limit = options?.limit ?? DEFAULT_LIMIT;
    const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;

    const clientIp = extractClientIp(req);
    this.consumeBucket(`${clientIp}:${req.method}:${req.path}`, limit, ttlMs);

    // Also enforce per-account throttling on login to resist distributed IP rotation
    if (
      req.path.endsWith('/auth/login') &&
      req.body &&
      typeof (req.body as Record<string, unknown>).email === 'string'
    ) {
      const email = ((req.body as Record<string, unknown>).email as string)
        .trim()
        .toLowerCase();
      if (email) {
        this.consumeBucket(`login-email:${email}`, limit, ttlMs);
      }
    }

    return true;
  }
}
