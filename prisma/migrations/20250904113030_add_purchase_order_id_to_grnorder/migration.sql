-- AlterTable
ALTER TABLE "public"."GRNOrder" ADD COLUMN     "purchaseOrderId" INTEGER;

-- AddForeignKey
ALTER TABLE "public"."GRNOrder" ADD CONSTRAINT "GRNOrder_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "public"."PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
