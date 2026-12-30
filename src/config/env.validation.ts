import { z } from 'zod';

export type JwtTimespan = `${number}${'s' | 'm' | 'h' | 'd'}`;

const DEV_DEFAULT_JWT_SECRET =
  'knownexa-dev-jwt-secret-change-in-production-32chars';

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

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(4100),
    CORS_ORIGIN: z.string().optional(),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    JWT_SECRET: z
      .string()
      .min(16, 'JWT_SECRET must be at least 16 characters')
      .optional(),
    JWT_EXPIRES_IN: z
      .unknown()
      .optional()
      .transform((v) => normalizeJwtTimespan(v, '12h')),
    SEED_ADMIN_EMAIL: z.string().email().default('admin@knownexa.com'),
    SEED_ADMIN_PASSWORD: z.string().min(6).optional(),
    SEED_ADMIN_NAME: z.string().min(2).default('Knownexa Super Admin'),
    ENABLE_SWAGGER: z.enum(['true', 'false']).optional(),
    ALLOW_ADMIN_RESET: z.enum(['true', 'false']).optional().default('false'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_SECURE: z.enum(['true', 'false']).optional().default('false'),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    SMTP_FROM: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (
        !data.JWT_SECRET ||
        data.JWT_SECRET.length < 32 ||
        data.JWT_SECRET === DEV_DEFAULT_JWT_SECRET
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message:
            'In production, JWT_SECRET must be explicitly set to a strong secret of at least 32 characters.',
        });
      }
    }
  })
  .transform((data) => ({
    ...data,
    JWT_SECRET: data.JWT_SECRET || DEV_DEFAULT_JWT_SECRET,
    SEED_ADMIN_PASSWORD:
      data.SEED_ADMIN_PASSWORD ||
      (data.NODE_ENV === 'production' ? undefined : 'Knownexa@2026'),
    CORS_ORIGIN:
      data.CORS_ORIGIN ||
      (data.NODE_ENV === 'production'
        ? 'https://knownexa.com,https://www.knownexa.com'
        : 'http://localhost:5173,http://localhost:5174,http://localhost:3000,https://knownexa.com,https://www.knownexa.com'),
  }));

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
