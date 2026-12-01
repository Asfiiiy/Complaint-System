const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto'); // Backend yahi use kar raha hai

const prisma = new PrismaClient();

async function main() {
  const email = 'hashimkhanppda@gmail.com';
  const password = 'Hashim@1234';

  // Backend ki logic (image_322bf7.png) ke mutabiq hash banana
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  const storedPassword = `${salt}:${derivedKey}`; // Format: salt:key

  // Pehle purana record delete karein
  await prisma.staff.deleteMany({ where: { email } });

  // Naya record sahi hash ke sath banayein
  const admin = await prisma.staff.create({
    data: {
      email: email,
      password: storedPassword,
      role: 'MASTER',
      name: 'Hashim Khan',
      department: 'SUPPORT'
    },
  });

  console.log('🎉 Admin created with CORRECT PBKDF2 hash format!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
