-- DropForeignKey
ALTER TABLE "public"."GRNOrder" DROP CONSTRAINT "GRNOrder_receivePurchaseOrderId_fkey";

-- DropIndex
DROP INDEX "public"."GRNOrder_receivePurchaseOrderId_idx";
