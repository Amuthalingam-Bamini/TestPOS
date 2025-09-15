/*
  Warnings:

  - You are about to drop the column `quantity` on the `VendorReturn` table. All the data in the column will be lost.
  - You are about to drop the column `variationId` on the `VendorReturn` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."VendorReturn" DROP CONSTRAINT "VendorReturn_variationId_fkey";

-- AlterTable
ALTER TABLE "public"."VendorReturn" DROP COLUMN "quantity",
DROP COLUMN "variationId";

-- CreateTable
CREATE TABLE "public"."VendorReturnItem" (
    "id" SERIAL NOT NULL,
    "vendorReturnId" INTEGER NOT NULL,
    "variationId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "VendorReturnItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."VendorReturnItem" ADD CONSTRAINT "VendorReturnItem_vendorReturnId_fkey" FOREIGN KEY ("vendorReturnId") REFERENCES "public"."VendorReturn"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."VendorReturnItem" ADD CONSTRAINT "VendorReturnItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "public"."Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
