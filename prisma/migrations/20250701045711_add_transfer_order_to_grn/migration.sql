/*
  Warnings:

  - A unique constraint covering the columns `[transferOrderId]` on the table `GRNOrder` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `transferOrderId` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "GRNOrder" ADD COLUMN     "transferOrderId" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "GRNOrder_transferOrderId_key" ON "GRNOrder"("transferOrderId");

-- AddForeignKey
ALTER TABLE "GRNOrder" ADD CONSTRAINT "GRNOrder_transferOrderId_fkey" FOREIGN KEY ("transferOrderId") REFERENCES "TransferOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
