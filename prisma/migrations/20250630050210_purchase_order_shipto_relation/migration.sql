/*
  Warnings:

  - You are about to drop the column `shipTo` on the `PurchaseOrder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "PurchaseOrder" DROP COLUMN "shipTo",
ADD COLUMN     "shipToId" INTEGER;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_shipToId_fkey" FOREIGN KEY ("shipToId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
