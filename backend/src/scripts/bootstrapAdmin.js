import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export async function bootstrapAdmin() {
  const email = (env.adminEmail || '').trim().toLowerCase();
  const password = env.adminPassword || '';
  const name = (env.adminName || 'Portfolio Administrator').trim();

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env to bootstrap admin.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
    },
    create: {
      email,
      name,
      passwordHash,
      role: 'ADMIN',
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return admin;
}

const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('bootstrapAdmin.js');

if (isDirectRun) {
  bootstrapAdmin()
    .then((admin) => {
      console.log(`Admin bootstrapped: ${admin.email} (${admin.id})`);
    })
    .catch((err) => {
      console.error('Admin bootstrap failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
