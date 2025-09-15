/*
  Warnings:

  - You are about to drop the column `purchaseOrderId` on the `GRNOrder` table. All the data in the column will be lost.
  - Added the required column `receivePurchaseOrderId` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."GRNOrder_purchaseOrderId_idx";

-- AlterTable
ALTER TABLE "public"."GRNOrder" DROP COLUMN "purchaseOrderId",
ADD COLUMN     "receivePurchaseOrderId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "GRNOrder_receivePurchaseOrderId_idx" ON "public"."GRNOrder"("receivePurchaseOrderId");

-- AddForeignKey
ALTER TABLE "public"."GRNOrder" ADD CONSTRAINT "GRNOrder_receivePurchaseOrderId_fkey" FOREIGN KEY ("receivePurchaseOrderId") REFERENCES "public"."ReceivePurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
