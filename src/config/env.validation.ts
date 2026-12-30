import { z } from 'zod';

export type JwtTimespan = `${number}${'s' | 'm' | 'h' | 'd'}`;

export function normalizeJwtTimespan(
  raw: unknown,
  fallback: JwtTimespan,
): JwtTimespan | number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^["']|["']$/g, '').trim();
    if (/^\d+$/.test(cleaned)) {
      const secs = Number(cleaned);
      if (secs > 0) return secs;
    }
    if (/^\d+[smhd]$/.test(cleaned)) {
      return cleaned as JwtTimespan;
    }
  }
  return fallback;
}

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4100),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5173,http://localhost:5174,http://localhost:3000,https://knownexa.com,https://www.knownexa.com'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('knownexa-dev-jwt-secret-change-in-production-32chars'),
  JWT_EXPIRES_IN: z
    .unknown()
    .optional()
    .transform((v) => normalizeJwtTimespan(v, '12h')),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@knownexa.com'),
  SEED_ADMIN_PASSWORD: z.string().min(6).default('Knownexa@2026'),
  SEED_ADMIN_NAME: z.string().min(2).default('Knownexa Super Admin'),
  ENABLE_SWAGGER: z.enum(['true', 'false']).optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).optional().default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return parsed.data;
}
