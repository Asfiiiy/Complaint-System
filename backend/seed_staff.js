const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const crypto = require('crypto');

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return `${salt}:${hash}`;
}

async function main() {
    const staffCount = await prisma.staff.count();
    if (staffCount === 0) {
        console.log('Seeding default admin staff...');

        const defaultPassword = hashPassword('123456');
        const masterPassword = hashPassword('Ehsan1234');

        // 1. Create Master Admin
        await prisma.staff.create({
            data: {
                name: 'Master Admin',
                email: 'ehsanppda@gmail.com',
                role: 'MASTER',
                department: 'QUALITY_ASSURANCE',
                password: masterPassword
            }
        });

        // 2. Create Department Staff
        const departments = ['ADMISSIONS', 'TUTORS', 'SUPPORT', 'FINANCE', 'REGISTRAR'];
        for (const dept of departments) {
            await prisma.staff.create({
                data: {
                    name: `${dept} Officer`,
                    email: `${dept.toLowerCase()}@ilc.edu`,
                    role: 'STAFF',
                    department: dept,
                    password: defaultPassword
                }
            });
        }
        console.log('Default staff created.');
    } else {
        console.log('Staff already exists.');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
