/*
  Warnings:

  - You are about to drop the column `note` on the `GRNOrder` table. All the data in the column will be lost.
  - You are about to drop the column `receiver` on the `GRNOrder` table. All the data in the column will be lost.
  - You are about to drop the column `shipTo` on the `GRNOrder` table. All the data in the column will be lost.
  - You are about to drop the column `transferOrderId` on the `GRNOrder` table. All the data in the column will be lost.
  - You are about to drop the column `vendorId` on the `GRNOrder` table. All the data in the column will be lost.
  - Added the required column `createdBy` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `location` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `paymentStatus` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `purchaseOrderId` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vendorName` to the `GRNOrder` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."GRNOrder" DROP CONSTRAINT "GRNOrder_transferOrderId_fkey";

-- DropForeignKey
ALTER TABLE "public"."GRNOrder" DROP CONSTRAINT "GRNOrder_vendorId_fkey";

-- DropIndex
DROP INDEX "public"."GRNOrder_transferOrderId_key";

-- AlterTable
ALTER TABLE "public"."GRNOrder" DROP COLUMN "note",
DROP COLUMN "receiver",
DROP COLUMN "shipTo",
DROP COLUMN "transferOrderId",
DROP COLUMN "vendorId",
ADD COLUMN     "createdBy" TEXT NOT NULL,
ADD COLUMN     "location" TEXT NOT NULL,
ADD COLUMN     "paymentStatus" TEXT NOT NULL,
ADD COLUMN     "purchaseOrderId" INTEGER NOT NULL,
ADD COLUMN     "status" TEXT NOT NULL,
ADD COLUMN     "vendorName" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "GRNOrder_purchaseOrderId_idx" ON "public"."GRNOrder"("purchaseOrderId");
