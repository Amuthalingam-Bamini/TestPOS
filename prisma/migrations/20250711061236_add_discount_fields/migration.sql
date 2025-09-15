-- AlterTable
ALTER TABLE "Discount" ADD COLUMN     "buyDiscount" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "days" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "expiresOn" TIMESTAMP(3),
ADD COLUMN     "validFrom" TIMESTAMP(3);
