/*
  Warnings:

  - You are about to drop the column `shipToId` on the `TransferOrder` table. All the data in the column will be lost.
  - Added the required column `purchaseOrderId` to the `TransferOrder` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "TransferOrder" DROP CONSTRAINT "TransferOrder_shipToId_fkey";

-- AlterTable
ALTER TABLE "TransferOrder" DROP COLUMN "shipToId",
ADD COLUMN     "purchaseOrderId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "TransferOrder" ADD CONSTRAINT "TransferOrder_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
