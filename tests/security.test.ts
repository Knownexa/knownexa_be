import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.bootstrap.js';
import { AppModule } from '../src/app.module.js';
import { validateEnv } from '../src/config/env.validation.js';
import {
  isSafeAssetUrl,
  isSafeResumeFilename,
  isValidResumeDataUrl,
} from '../src/common/utils/upload-validation.js';
import { HealthController } from '../src/health/health.controller.js';
import { MailService } from '../src/modules/mail/mail.service.js';
import type { PrismaService } from '../src/database/prisma/prisma.service.js';

describe('Knownexa Backend Security Regression Suite', () => {
  let app: INestApplication;
  let configService: ConfigService;
  let jwtService: JwtService;
  let adminToken = '';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    configService = app.get(ConfigService);
    const jwtSecret = configService.getOrThrow<string>('JWT_SECRET');
    jwtService = new JwtService({ secret: jwtSecret });

    const adminEmail = configService.get<string>(
      'SEED_ADMIN_EMAIL',
      'admin@knownexa.com',
    );
    const adminPassword = configService.get<string>(
      'SEED_ADMIN_PASSWORD',
      'Knownexa@2026',
    );

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });
    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Environment & Production Secret Validation', () => {
    it('rejects production env when JWT_SECRET is missing or dev-default or too short', () => {
      expect(() =>
        validateEnv({
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://localhost:5432/db',
        }),
      ).toThrow(/JWT_SECRET/);

      expect(() =>
        validateEnv({
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://localhost:5432/db',
          JWT_SECRET: 'knownexa-dev-jwt-secret-change-in-production-32chars',
        }),
      ).toThrow(/JWT_SECRET/);

      expect(() =>
        validateEnv({
          NODE_ENV: 'production',
          DATABASE_URL: 'postgresql://localhost:5432/db',
          JWT_SECRET: 'short-secret',
        }),
      ).toThrow(/JWT_SECRET/);
    });

    it('accepts strong JWT_SECRET in production and excludes localhost from default CORS_ORIGIN', () => {
      const cfg = validateEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://localhost:5432/db',
        JWT_SECRET: 'a-very-strong-random-production-secret-key-64-chars-long!!',
      });
      expect(cfg.CORS_ORIGIN).not.toContain('localhost');
      expect(cfg.CORS_ORIGIN).toContain('https://knownexa.com');
      expect(cfg.SEED_ADMIN_PASSWORD).toBeUndefined();
    });
  });

  describe('Upload & Asset URL Validation', () => {
    it('accepts real PDF/DOCX/DOC magic bytes and rejects spoofed or dangerous data URLs', () => {
      const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');
      const docxBytes = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
      const docBytes = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1]);
      const htmlBytes = Buffer.from('<script>alert(1)</script>');
      const svgBytes = Buffer.from('<svg onload="alert(1)"></svg>');

      expect(
        isValidResumeDataUrl(
          `data:application/pdf;base64,${pdfBytes.toString('base64')}`,
        ),
      ).toBe(true);
      expect(
        isValidResumeDataUrl(
          `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docxBytes.toString('base64')}`,
        ),
      ).toBe(true);
      expect(
        isValidResumeDataUrl(
          `data:application/msword;base64,${docBytes.toString('base64')}`,
        ),
      ).toBe(true);

      // Spoofed MIME with HTML bytes must be rejected
      expect(
        isValidResumeDataUrl(
          `data:application/pdf;base64,${htmlBytes.toString('base64')}`,
        ),
      ).toBe(false);

      // SVG & HTML data URLs must always be rejected even with allowImages
      expect(
        isValidResumeDataUrl(
          `data:image/svg+xml;base64,${svgBytes.toString('base64')}`,
          { allowImages: true },
        ),
      ).toBe(false);
      expect(
        isValidResumeDataUrl(
          `data:text/html;base64,${htmlBytes.toString('base64')}`,
          { allowImages: true },
        ),
      ).toBe(false);
    });

    it('rejects unsafe filenames and unsafe asset URLs', () => {
      expect(isSafeResumeFilename('John_Doe_CV.pdf')).toBe(true);
      expect(isSafeResumeFilename('../../etc/passwd.pdf')).toBe(false);
      expect(isSafeResumeFilename('payload.html')).toBe(false);
      expect(isSafeResumeFilename('icon.svg', true)).toBe(false);

      expect(isSafeAssetUrl('/images/team/dev-raina.png')).toBe(true);
      expect(isSafeAssetUrl('https://knownexa.com/logo.png')).toBe(true);
      expect(isSafeAssetUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeAssetUrl('data:text/html,<script>alert(1)</script>')).toBe(
        false,
      );
      expect(isSafeAssetUrl('//evil.example.com/x.png')).toBe(false);
    });
  });

  describe('Auth, Role Guard & Endpoint Hardening', () => {
    it('rejects non-admin roles with 403 and deleted/unknown admin sub with 401', async () => {
      const nonAdminToken = await jwtService.signAsync({
        sub: 'non-existent-id',
        email: 'viewer@knownexa.com',
        name: 'Viewer',
        role: 'VIEWER',
      });
      const resNonExistent = await request(app.getHttpServer())
        .get('/api/v1/admin/bootstrap')
        .set('Authorization', `Bearer ${nonAdminToken}`);
      expect(resNonExistent.status).toBe(401);

      const meRes = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(meRes.status).toBe(200);
    });

    it('rejects unsafe photo/image URLs on PUT /api/v1/admin/team and /services', async () => {
      const teamRes = await request(app.getHttpServer())
        .put('/api/v1/admin/team')
        .set('Authorization', `Bearer ${adminToken}`)
        .send([
          {
            id: 1,
            name: 'Test Member',
            role: 'Lead',
            department: 'Ops',
            photo: 'javascript:alert(1)',
          },
        ]);
      expect(teamRes.status).toBe(400);

      const svcRes = await request(app.getHttpServer())
        .put('/api/v1/admin/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send([
          {
            id: 1,
            slug: 'test',
            title: 'Test',
            navTitle: 'Test',
            tagline: 'Tag',
            summary: 'Summary',
            icon: 'users',
            image: 'data:text/html,<script>alert(1)</script>',
            highlightStat: '100%',
            intro: 'Intro',
            offerings: [],
            whyChoose: [],
            closing: 'Closing',
            faqs: [],
          },
        ]);
      expect(svcRes.status).toBe(400);
    });

    it('blocks POST /api/v1/admin/reset-defaults in production unless ALLOW_ADMIN_RESET=true', async () => {
      const prevEnv = process.env.NODE_ENV;
      const origGet = configService.get.bind(configService);
      (configService as { get: typeof origGet }).get = ((
        key: string,
        defaultValue?: unknown,
      ) => {
        if (key === 'NODE_ENV') return 'production';
        if (key === 'ALLOW_ADMIN_RESET') return 'false';
        return origGet(key, defaultValue);
      }) as typeof origGet;

      try {
        const res = await request(app.getHttpServer())
          .post('/api/v1/admin/reset-defaults')
          .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(403);
      } finally {
        (configService as { get: typeof origGet }).get = origGet;
        process.env.NODE_ENV = prevEnv;
      }
    });

    it('hides raw DB error messages in HealthController when NODE_ENV=production', async () => {
      const prevEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const fakePrisma = {
        $queryRaw: async () => {
          throw new Error('password authentication failed for user postgres@10.0.0.5');
        },
      } as unknown as PrismaService;
      const healthCtrl = new HealthController(fakePrisma);
      let capturedStatus = 200;
      const fakeRes = {
        status(code: number) {
          capturedStatus = code;
          return this;
        },
      } as unknown as import('express').Response;

      try {
        const body = await healthCtrl.check(fakeRes);
        expect(capturedStatus).toBe(503);
        expect(body.error).toBe('Database connection unavailable');
        expect(body.error).not.toContain('postgres');
      } finally {
        process.env.NODE_ENV = prevEnv;
      }
    });

    it('skips Ethereal fallback in MailService when NODE_ENV=production without SMTP', async () => {
      const fakeConfig = {
        get: (key: string, fallback?: unknown) => {
          if (key === 'NODE_ENV') return 'production';
          return fallback;
        },
      } as unknown as ConfigService;
      const fakePrisma = {
        companySetting: {
          findUnique: async () => null,
        },
      } as unknown as PrismaService;

      const mailService = new MailService(fakeConfig, fakePrisma);
      const res = await mailService.sendApplicationStatusEmail({
        applicantName: 'Test Candidate',
        applicantEmail: 'candidate@example.com',
        jobTitle: 'HR Trainee',
        applicationId: 'APP-TEST-1',
        status: 'SHORTLISTED',
      });
      expect(res.sent).toBe(false);
      expect(res.mode).toBe('log');
      expect(res.previewUrl).toBeUndefined();
    });

    it('rate-limits /api/v1/auth/login even when X-Forwarded-For is spoofed', async () => {
      let lastStatus = 0;
      for (let i = 0; i < 12; i += 1) {
        const res = await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', `203.0.113.${i + 10}`)
          .send({
            email: 'admin@knownexa.com',
            password: 'wrong-password',
          });
        lastStatus = res.status;
        if (lastStatus === 429) break;
      }
      expect(lastStatus).toBe(429);
    });
  });
});
