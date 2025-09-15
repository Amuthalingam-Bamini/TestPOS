-- AlterTable
ALTER TABLE "public"."Vendor" ALTER COLUMN "taxRegistrationNumber" DROP NOT NULL,
ALTER COLUMN "companyRegistrationNumber" DROP NOT NULL;
