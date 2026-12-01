const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Deleting existing staff...');
    // Delete Notes first due to FK constraint
    await prisma.note.deleteMany({});

    // We cannot easily delete complaints if they link to staff, so we set assignedTo to null first
    await prisma.complaint.updateMany({ data: { staffId: null } });

    await prisma.staff.deleteMany({});
    console.log('Staff deleted.');

    // Now running the create logic directly here
    console.log('Seeding fresh staff...');
    // 1. Create Master Admin
    await prisma.staff.create({
        data: { name: 'Super Admin', email: 'admin@ilc.edu', role: 'ADMIN', department: 'SUPPORT' }
    });

    // 2. Create Department Staff
    const departments = ['ADMISSIONS', 'TUTORS', 'SUPPORT'];
    for (const dept of departments) {
        await prisma.staff.create({
            data: {
                name: `${dept} Officer`,
                email: `${dept.toLowerCase()}@ilc.edu`,
                role: 'STAFF',
                department: dept
            }
        });
    }
    console.log('Fresh staff seeded!');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
