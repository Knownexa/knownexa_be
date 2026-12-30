import fs from 'node:fs';
import path from 'node:path';
import { Prisma, type PrismaClient } from '@prisma/client';
import { hashPassword } from '../../common/utils/password.js';
import { buildResumePdfDataUrl } from '../../common/utils/pdf-resume.js';

export interface AdminSeedOptions {
  email?: string;
  password?: string;
  name?: string;
}

export interface ServiceContentPayload {
  id: number;
  slug: string;
  title: string;
  heroHeadline?: string;
  navTitle: string;
  tagline: string;
  summary: string;
  icon: string;
  image: string;
  highlightStat: string;
  intro: string;
  offerings: unknown;
  deliveryProcessTitle?: string;
  deliveryProcess?: unknown;
  whyChoose: unknown;
  closing: string;
  disclosure?: string;
  ctaLabel?: string;
  faqs: unknown;
}

interface DefaultCatalog {
  companySettings: {
    legalName: string;
    tagline: string;
    email: string;
    salesPhones: string[];
    whatsapp: string;
    whatsappNumberClean: string;
    hours: string;
    address: string;
    footerBlurb: string;
  };
  services: ServiceContentPayload[];
  jobs: Array<{
    id: number;
    title: string;
    location: string;
    salary: string;
    jobType: string;
    department: string;
    highlights: string[];
  }>;
  team: Array<{
    id: number;
    name: string;
    role: string;
    department: string;
    photo: string;
  }>;
  testimonials: Array<{
    id: number;
    name: string;
    role: string;
    quote: string;
    rating: number;
    tag: string;
  }>;
  statutoryTimeline: Array<{
    day: string;
    title: string;
    detail: string;
    status: string;
  }>;
}

const DEFAULT_INQUIRIES = [
  {
    id: 'INQ-2026-101',
    name: 'Rajesh Verma',
    company: 'Apex Auto Components Pvt. Ltd.',
    phone: '+91 98114 22890',
    email: 'r.verma@apexauto.in',
    service: 'Factory & Labour Law Compliance',
    headcount: '100–499 employees',
    message:
      'Need Factory Act licence renewal, CLRA contractor registers, and monthly audit compliance for our Greater Noida plant.',
    status: 'NEW' as const,
    notes: 'Priority plant inspection due next month.',
    createdAt: new Date('2026-12-25T10:15:00.000Z'),
  },
  {
    id: 'INQ-2026-102',
    name: 'Neha Kapoor',
    company: 'CloudBridge Technologies',
    phone: '+91 98731 55410',
    email: 'neha.k@cloudbridge.io',
    service: 'Payroll & Statutory Compliance',
    headcount: '20–99 employees',
    message:
      'Looking to outsource monthly payroll processing, UAN/EPF ECR filing, and TDS Form 24Q for 68 corporate staff.',
    status: 'PROPOSAL_SENT' as const,
    notes: 'Commercial quote shared via email.',
    createdAt: new Date('2026-12-24T14:30:00.000Z'),
  },
  {
    id: 'INQ-2026-103',
    name: 'Sandeep Chauhan',
    company: 'SwiftHaul Logistics',
    phone: '+91 99582 77104',
    email: 'ops@swifthaul.co.in',
    service: 'Manpower Outsourcing & Staffing',
    headcount: '100–499 employees',
    message:
      'Require 45 warehouse associates, supervisors, and 2 dispatch coordinators on third-party payroll for Bhiwandi & Kundli hubs.',
    status: 'CONTACTED' as const,
    notes: 'Discovery call scheduled with Operations Head.',
    createdAt: new Date('2026-12-23T09:20:00.000Z'),
  },
];

const amanPdf = buildResumePdfDataUrl({
  id: 'APP-2026-201',
  applicantName: 'Aman Tiwari',
  jobTitle: 'Sales Executive',
  applicantPhone: '+91 97184 31209',
  applicantEmail: 'aman.tiwari@gmail.com',
  resumeName: 'Aman_Tiwari_B2B_Sales_Resume.pdf',
  status: 'SHORTLISTED',
  createdAt: '2026-12-24T11:45:00.000Z',
  coverNote:
    '2.5 years of B2B corporate sales experience across Delhi NCR staffing and HR SaaS accounts.',
  extraSections: [
    {
      heading: 'Experience Highlights',
      lines: [
        'B2B Business Development Executive (Delhi NCR) — Managed 40+ enterprise HR & staffing accounts.',
        'Key Skills: Enterprise client acquisition, SLA negotiation, payroll & statutory pitch, CRM pipeline.',
      ],
    },
  ],
});

const priyaPdf = buildResumePdfDataUrl({
  id: 'APP-2026-202',
  applicantName: 'Priya Singh',
  jobTitle: 'HR Trainee',
  applicantPhone: '+91 96509 84122',
  applicantEmail: 'priyasingh.hr@outlook.com',
  resumeName: 'Priya_Singh_MBA_HR_CV.pdf',
  status: 'NEW',
  createdAt: '2026-12-25T16:10:00.000Z',
  coverNote:
    'MBA HR (2026) graduate eager to gain hands-on exposure in onboarding, EPF/ESIC portals, and payroll coordination.',
  extraSections: [
    {
      heading: 'Education & Skills',
      lines: [
        'MBA in Human Resource Management (2026) — Labour Compliance & Talent Operations specialization.',
        'Key Skills: EPF/ESIC onboarding, attendance & payroll coordination, candidate screening.',
      ],
    },
  ],
});

const DEFAULT_APPLICATIONS = [
  {
    id: 'APP-2026-201',
    jobId: 1,
    jobTitle: 'Sales Executive',
    applicantName: 'Aman Tiwari',
    applicantPhone: '+91 97184 31209',
    applicantEmail: 'aman.tiwari@gmail.com',
    resumeName: 'Aman_Tiwari_B2B_Sales_Resume.pdf',
    resumeData: amanPdf.dataUrl,
    resumeSize: amanPdf.size,
    coverNote:
      '2.5 years of B2B corporate sales experience across Delhi NCR staffing and HR SaaS accounts.',
    status: 'SHORTLISTED' as const,
    createdAt: new Date('2026-12-24T11:45:00.000Z'),
  },
  {
    id: 'APP-2026-202',
    jobId: 2,
    jobTitle: 'HR Trainee',
    applicantName: 'Priya Singh',
    applicantPhone: '+91 96509 84122',
    applicantEmail: 'priyasingh.hr@outlook.com',
    resumeName: 'Priya_Singh_MBA_HR_CV.pdf',
    resumeData: priyaPdf.dataUrl,
    resumeSize: priyaPdf.size,
    coverNote:
      'MBA HR (2026) graduate eager to gain hands-on exposure in onboarding, EPF/ESIC portals, and payroll coordination.',
    status: 'NEW' as const,
    createdAt: new Date('2026-12-25T16:10:00.000Z'),
  },
];

export function loadDefaultCatalog(): DefaultCatalog {
  const catalogPath = path.resolve(process.cwd(), 'prisma/defaultCatalog.json');
  return JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as DefaultCatalog;
}

export async function ensureAdminSeeded(
  prisma: PrismaClient,
  options: AdminSeedOptions = {},
): Promise<void> {
  const email = (
    options.email ||
    process.env.SEED_ADMIN_EMAIL ||
    'admin@knownexa.com'
  )
    .trim()
    .toLowerCase();
  const password =
    options.password ||
    process.env.SEED_ADMIN_PASSWORD ||
    (process.env.NODE_ENV === 'production' ? undefined : 'Knownexa@2026');
  if (!password) {
    throw new Error(
      'SEED_ADMIN_PASSWORD must be explicitly configured in production.',
    );
  }
  const name =
    options.name || process.env.SEED_ADMIN_NAME || 'Knownexa Super Admin';

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (!existing) {
    await prisma.adminUser.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(password),
        role: 'SUPER_ADMIN',
      },
    });
  }
}

/**
 * Maps service payloads into ordered Prisma ServiceContent rows for batch inserts.
 */
export function toServiceCreateManyInputs(
  services: ServiceContentPayload[],
): Prisma.ServiceContentCreateManyInput[] {
  return services.map((svc, idx) => ({
    id: svc.id,
    slug: svc.slug,
    title: svc.title,
    heroHeadline: svc.heroHeadline ?? null,
    navTitle: svc.navTitle,
    tagline: svc.tagline,
    summary: svc.summary,
    icon: svc.icon,
    image: svc.image,
    highlightStat: svc.highlightStat,
    intro: svc.intro,
    offerings: svc.offerings as Prisma.InputJsonValue,
    deliveryProcessTitle: svc.deliveryProcessTitle ?? null,
    deliveryProcess: svc.deliveryProcess
      ? (svc.deliveryProcess as Prisma.InputJsonValue)
      : Prisma.JsonNull,
    whyChoose: svc.whyChoose as Prisma.InputJsonValue,
    closing: svc.closing,
    disclosure: svc.disclosure ?? null,
    ctaLabel: svc.ctaLabel ?? null,
    faqs: svc.faqs as Prisma.InputJsonValue,
    sortOrder: idx,
  }));
}

export async function resetCatalogAndSampleData(
  prisma: PrismaClient,
  adminOptions?: AdminSeedOptions,
): Promise<void> {
  const catalog = loadDefaultCatalog();

  await prisma.$transaction(
    async (tx) => {
      await tx.jobApplication.deleteMany();
      await tx.consultationInquiry.deleteMany();
      await tx.jobOpening.deleteMany();
      await tx.teamMember.deleteMany();
      await tx.testimonial.deleteMany();
      await tx.statutoryTimelineItem.deleteMany();
      await tx.serviceContent.deleteMany();

      await tx.companySetting.upsert({
        where: { id: 1 },
        update: catalog.companySettings,
        create: { id: 1, ...catalog.companySettings },
      });

      const serviceRows = toServiceCreateManyInputs(catalog.services);
      if (serviceRows.length > 0) {
        await tx.serviceContent.createMany({ data: serviceRows });
      }

      if (catalog.jobs.length > 0) {
        await tx.jobOpening.createMany({
          data: catalog.jobs.map((job, idx) => ({ ...job, sortOrder: idx })),
        });
      }

      if (catalog.team.length > 0) {
        await tx.teamMember.createMany({
          data: catalog.team.map((member, idx) => ({ ...member, sortOrder: idx })),
        });
      }

      if (catalog.testimonials.length > 0) {
        await tx.testimonial.createMany({
          data: catalog.testimonials.map((item, idx) => ({
            ...item,
            sortOrder: idx,
          })),
        });
      }

      if (catalog.statutoryTimeline.length > 0) {
        await tx.statutoryTimelineItem.createMany({
          data: catalog.statutoryTimeline.map((item, idx) => ({
            ...item,
            sortOrder: idx,
          })),
        });
      }

      await tx.consultationInquiry.createMany({ data: DEFAULT_INQUIRIES });
      await tx.jobApplication.createMany({ data: DEFAULT_APPLICATIONS });
    },
    { maxWait: 15000, timeout: 45000 },
  );

  await ensureAdminSeeded(prisma, adminOptions);
}
