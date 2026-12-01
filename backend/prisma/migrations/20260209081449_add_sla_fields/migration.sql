-- CreateEnum
CREATE TYPE "Status" AS ENUM ('PENDING', 'OPEN', 'IN_PROGRESS', 'RESOLVED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Department" ADD VALUE 'FINANCE';
ALTER TYPE "Department" ADD VALUE 'REGISTRAR';

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'MASTER';

-- AlterTable
ALTER TABLE "complaints" ADD COLUMN     "escalationTriggerHours" INTEGER,
ADD COLUMN     "firstResponseDeadline" TIMESTAMP(3),
ADD COLUMN     "firstResponseTime" TIMESTAMP(3),
ADD COLUMN     "resolutionDeadline" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "staff" ADD COLUMN     "password" TEXT NOT NULL DEFAULT '123456';
