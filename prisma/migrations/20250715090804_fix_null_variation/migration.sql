/*
  Warnings:

  - You are about to drop the column `itemId` on the `PurchaseOrderItem` table. All the data in the column will be lost.
  - You are about to drop the column `itemId` on the `TransferOrderItem` table. All the data in the column will be lost.
  - Made the column `variationId` on table `PurchaseOrderItem` required. This step will fail if there are existing NULL values in that column.
  - Made the column `variationId` on table `TransferOrderItem` required. This step will fail if there are existing NULL values in that column.

*/

-- Delete invalid records before constraint is applied
DELETE FROM "PurchaseOrderItem" WHERE "variationId" IS NULL;
DELETE FROM "TransferOrderItem" WHERE "variationId" IS NULL;

-- DropForeignKey
ALTER TABLE "PurchaseOrderItem" DROP CONSTRAINT "PurchaseOrderItem_variationId_fkey";

-- DropForeignKey
ALTER TABLE "TransferOrderItem" DROP CONSTRAINT "TransferOrderItem_itemId_fkey";

-- DropForeignKey
ALTER TABLE "TransferOrderItem" DROP CONSTRAINT "TransferOrderItem_variationId_fkey";

-- AlterTable
ALTER TABLE "PurchaseOrderItem" DROP COLUMN "itemId",
ALTER COLUMN "variationId" SET NOT NULL;

-- AlterTable
ALTER TABLE "TransferOrderItem" DROP COLUMN "itemId",
ALTER COLUMN "variationId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "PurchaseOrderItem" ADD CONSTRAINT "PurchaseOrderItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransferOrderItem" ADD CONSTRAINT "TransferOrderItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

