/*
  Warnings:

  - You are about to drop the column `purchaseOrderId` on the `TransferOrder` table. All the data in the column will be lost.
  - Added the required column `shipToId` to the `TransferOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `TransferOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `TransferOrderItem` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."TransferOrder" DROP CONSTRAINT "TransferOrder_purchaseOrderId_fkey";

-- AlterTable
ALTER TABLE "public"."TransferOrder" DROP COLUMN "purchaseOrderId",
ADD COLUMN     "shipToId" INTEGER NOT NULL,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'Pending',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."TransferOrderItem" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."TransferOrder" ADD CONSTRAINT "TransferOrder_shipToId_fkey" FOREIGN KEY ("shipToId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
