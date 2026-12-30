import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.bootstrap.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma/prisma.service.js';

describe('Knownexa NestJS Backend API Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let configService: ConfigService;
  const createdInquiryIds: string[] = [];
  const createdApplicationIds: string[] = [];
  let adminToken = '';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    configService = app.get(ConfigService);
  });

  afterAll(async () => {
    if (createdInquiryIds.length > 0) {
      await prisma.consultationInquiry.deleteMany({
        where: { id: { in: createdInquiryIds } },
      });
    }
    if (createdApplicationIds.length > 0) {
      await prisma.jobApplication.deleteMany({
        where: { id: { in: createdApplicationIds } },
      });
    }
    await app.close();
  });

  it('GET /api/v1/health reports connected PostgreSQL database', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
  });

  it('GET /api/v1/public/bootstrap returns seeded services, team, jobs, and settings', async () => {
    const res = await request(app.getHttpServer()).get(
      '/api/v1/public/bootstrap',
    );
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.services)).toBe(true);
    expect(res.body.services.length).toBeGreaterThanOrEqual(9);
    expect(Array.isArray(res.body.team)).toBe(true);
    expect(res.body.team.length).toBeGreaterThanOrEqual(8);
    expect(res.body.companySettings?.legalName).toContain('Knownexa');
  });

  it('POST /api/v1/inquiries creates a consultation inquiry', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/inquiries')
      .send({
        name: 'Vitest Client Lead',
        company: 'Test Corp India',
        phone: '+91 98111 00000',
        email: 'lead@testcorp.in',
        service: 'Payroll & Statutory Compliance',
        headcount: '20–99 employees',
        message: 'Automated integration test inquiry',
      });

    expect(res.status).toBe(201);
    expect(res.body.inquiry?.id).toMatch(/^INQ-/);
    expect(res.body.inquiry?.status).toBe('NEW');
    createdInquiryIds.push(res.body.inquiry.id);
  });

  it('POST /api/v1/applications creates a job application', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/applications')
      .send({
        jobId: 1,
        jobTitle: 'Sales Executive',
        applicantName: 'Vitest Candidate',
        applicantPhone: '+91 98222 11111',
        applicantEmail: 'candidate@example.com',
        resumeName: 'Candidate_CV.pdf',
        coverNote: 'Integration test application',
      });

    expect(res.status).toBe(201);
    expect(res.body.application?.id).toMatch(/^APP-/);
    expect(res.body.application?.status).toBe('NEW');
    createdApplicationIds.push(res.body.application.id);
  });

  it('blocks /api/v1/admin/bootstrap without token and authenticates admin login', async () => {
    const unauth = await request(app.getHttpServer()).get(
      '/api/v1/admin/bootstrap',
    );
    expect(unauth.status).toBe(401);

    const adminEmail = configService.get<string>(
      'SEED_ADMIN_EMAIL',
      'admin@knownexa.com',
    );
    const adminPassword = configService.get<string>(
      'SEED_ADMIN_PASSWORD',
      'Knownexa@2026',
    );

    const badLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: adminEmail,
        password: 'wrong-password',
      });
    expect(badLogin.status).toBe(401);

    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: adminEmail,
        password: adminPassword,
      });
    expect(login.status).toBe(200);
    expect(typeof login.body.accessToken).toBe('string');
    adminToken = login.body.accessToken;

    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.admin?.email).toBe(adminEmail.toLowerCase());

    const adminRes = await request(app.getHttpServer())
      .get('/api/v1/admin/bootstrap')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(Array.isArray(adminRes.body.inquiries)).toBe(true);
    expect(Array.isArray(adminRes.body.applications)).toBe(true);
  });

  it('PATCH /api/v1/admin/inquiries/:id updates lead status and notes', async () => {
    const id = createdInquiryIds[0];
    const patch = await request(app.getHttpServer())
      .patch(`/api/v1/admin/inquiries/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CONTACTED', notes: 'Called via Vitest' });

    expect(patch.status).toBe(200);
    expect(patch.body.inquiry.status).toBe('CONTACTED');
    expect(patch.body.inquiry.notes).toBe('Called via Vitest');
  });

  it('PATCH and DELETE /api/v1/admin/applications/:id and /inquiries/:id work and return frontend-compatible validation errors', async () => {
    const badRes = await request(app.getHttpServer())
      .post('/api/v1/inquiries')
      .send({ name: 'A' });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error).toBe('Validation failed');

    const appId = createdApplicationIds[0];
    const patchApp = await request(app.getHttpServer())
      .patch(`/api/v1/admin/applications/${appId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SHORTLISTED' });
    expect(patchApp.status).toBe(200);
    expect(patchApp.body.application.status).toBe('SHORTLISTED');

    const delApp = await request(app.getHttpServer())
      .delete(`/api/v1/admin/applications/${appId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delApp.status).toBe(200);
    expect(delApp.body.deleted).toBe(true);

    const inqId = createdInquiryIds[0];
    const delInq = await request(app.getHttpServer())
      .delete(`/api/v1/admin/inquiries/${inqId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delInq.status).toBe(200);
    expect(delInq.body.deleted).toBe(true);
  });

  it('rejects malicious resume payloads and unsafe filenames on POST /api/v1/applications', async () => {
    const htmlBase64 = Buffer.from('<script>alert(1)</script>').toString(
      'base64',
    );
    const badMimeRes = await request(app.getHttpServer())
      .post('/api/v1/applications')
      .send({
        jobId: 1,
        jobTitle: 'Sales Executive',
        applicantName: 'Security Test',
        applicantPhone: '+91 98222 11111',
        applicantEmail: 'sec@example.com',
        resumeName: 'resume.pdf',
        resumeData: `data:text/html;base64,${htmlBase64}`,
      });
    expect(badMimeRes.status).toBe(400);

    const badExtRes = await request(app.getHttpServer())
      .post('/api/v1/applications')
      .send({
        jobId: 1,
        jobTitle: 'Sales Executive',
        applicantName: 'Security Test',
        applicantPhone: '+91 98222 11111',
        applicantEmail: 'sec@example.com',
        resumeName: '../../evil.html',
      });
    expect(badExtRes.status).toBe(400);
  });

  it('serves Swagger OpenAPI spec at /api/docs.json', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.info?.title).toBe('Knownexa Backend API');
  });
});
