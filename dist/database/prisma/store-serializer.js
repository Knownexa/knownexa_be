export async function getPublicBootstrap(prisma) {
    const [jobs, team, testimonials, timeline, services, companySettings] = await Promise.all([
        prisma.jobOpening.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.teamMember.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.statutoryTimelineItem.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.serviceContent.findMany({ orderBy: { sortOrder: 'asc' } }),
        prisma.companySetting.findUnique({ where: { id: 1 } }),
    ]);
    return {
        jobs: jobs.map((j) => ({
            id: j.id,
            title: j.title,
            location: j.location,
            salary: j.salary,
            jobType: j.jobType,
            department: j.department,
            highlights: j.highlights,
        })),
        team: team.map((m) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            department: m.department,
            photo: m.photo,
        })),
        testimonials: testimonials.map((t) => ({
            id: t.id,
            name: t.name,
            role: t.role,
            quote: t.quote,
            rating: t.rating,
            tag: t.tag,
        })),
        statutoryTimeline: timeline.map((item) => ({
            day: item.day,
            title: item.title,
            detail: item.detail,
            status: item.status,
        })),
        services: services.map((s) => ({
            id: s.id,
            slug: s.slug,
            title: s.title,
            ...(s.heroHeadline ? { heroHeadline: s.heroHeadline } : {}),
            navTitle: s.navTitle,
            tagline: s.tagline,
            summary: s.summary,
            icon: s.icon,
            image: s.image,
            highlightStat: s.highlightStat,
            intro: s.intro,
            offerings: s.offerings,
            ...(s.deliveryProcessTitle
                ? { deliveryProcessTitle: s.deliveryProcessTitle }
                : {}),
            ...(s.deliveryProcess ? { deliveryProcess: s.deliveryProcess } : {}),
            whyChoose: s.whyChoose,
            closing: s.closing,
            ...(s.disclosure ? { disclosure: s.disclosure } : {}),
            ...(s.ctaLabel ? { ctaLabel: s.ctaLabel } : {}),
            faqs: s.faqs,
        })),
        companySettings: companySettings
            ? {
                legalName: companySettings.legalName,
                tagline: companySettings.tagline,
                email: companySettings.email,
                salesPhones: companySettings.salesPhones,
                whatsapp: companySettings.whatsapp,
                whatsappNumberClean: companySettings.whatsappNumberClean,
                hours: companySettings.hours,
                address: companySettings.address,
                footerBlurb: companySettings.footerBlurb,
            }
            : null,
    };
}
export async function getAdminBootstrap(prisma) {
    const [publicData, inquiries, applications] = await Promise.all([
        getPublicBootstrap(prisma),
        prisma.consultationInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
        prisma.jobApplication.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);
    return {
        ...publicData,
        inquiries: inquiries.map((inq) => ({
            id: inq.id,
            name: inq.name,
            company: inq.company,
            phone: inq.phone,
            email: inq.email,
            service: inq.service,
            headcount: inq.headcount,
            message: inq.message,
            status: inq.status,
            notes: inq.notes,
            createdAt: inq.createdAt.toISOString(),
        })),
        applications: applications.map((app) => ({
            id: app.id,
            jobId: app.jobId ?? 0,
            jobTitle: app.jobTitle,
            applicantName: app.applicantName,
            applicantPhone: app.applicantPhone,
            applicantEmail: app.applicantEmail,
            resumeName: app.resumeName,
            resumeData: app.resumeData,
            resumeSize: app.resumeSize,
            coverNote: app.coverNote,
            status: app.status,
            createdAt: app.createdAt.toISOString(),
        })),
    };
}
//# sourceMappingURL=store-serializer.js.map