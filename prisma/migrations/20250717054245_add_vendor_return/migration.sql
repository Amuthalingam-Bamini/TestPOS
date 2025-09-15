/*
  Warnings:

  - You are about to drop the column `itemId` on the `VendorReturn` table. All the data in the column will be lost.
  - Made the column `variationId` on table `VendorReturn` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "VendorReturn" DROP CONSTRAINT "VendorReturn_itemId_fkey";

-- DropForeignKey
ALTER TABLE "VendorReturn" DROP CONSTRAINT "VendorReturn_variationId_fkey";

-- AlterTable
ALTER TABLE "VendorReturn" DROP COLUMN "itemId",
ALTER COLUMN "variationId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "VendorReturn" ADD CONSTRAINT "VendorReturn_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
