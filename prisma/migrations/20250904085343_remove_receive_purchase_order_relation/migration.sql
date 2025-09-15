/*
  Warnings:

  - You are about to drop the column `receivePurchaseOrderId` on the `GRNOrder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."GRNOrder" DROP COLUMN "receivePurchaseOrderId";
