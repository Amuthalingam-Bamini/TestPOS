/*
  Warnings:

  - You are about to drop the column `shipFrom` on the `TransferOrder` table. All the data in the column will be lost.
  - You are about to drop the column `shipTo` on the `TransferOrder` table. All the data in the column will be lost.
  - Added the required column `shipFromId` to the `TransferOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `shipToId` to the `TransferOrder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TransferOrder" DROP COLUMN "shipFrom",
DROP COLUMN "shipTo",
ADD COLUMN     "shipFromId" INTEGER NOT NULL,
ADD COLUMN     "shipToId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "TransferOrder" ADD CONSTRAINT "TransferOrder_shipFromId_fkey" FOREIGN KEY ("shipFromId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransferOrder" ADD CONSTRAINT "TransferOrder_shipToId_fkey" FOREIGN KEY ("shipToId") REFERENCES "PurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
