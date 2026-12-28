import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import {
  ensureAdminSeeded,
  resetCatalogAndSampleData,
} from '../src/database/prisma/seed-database.js';

const prisma = new PrismaClient();

async function main() {
  const existingServices = await prisma.serviceContent.count();
  if (existingServices === 0) {
    console.log('Seeding Knownexa initial database records...');
    await resetCatalogAndSampleData(prisma);
  } else {
    console.log(
      'Knownexa catalog already present; ensuring admin user exists...',
    );
    await ensureAdminSeeded(prisma);
  }
  console.log('Knownexa seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
