-- AlterTable
ALTER TABLE "public"."Location" ADD COLUMN     "approvalStatus" TEXT NOT NULL DEFAULT 'Pending',
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'Pending';
