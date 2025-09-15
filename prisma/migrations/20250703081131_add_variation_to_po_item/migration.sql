-- AlterTable
ALTER TABLE "PurchaseOrderItem" ADD COLUMN     "variationId" INTEGER;

-- CreateIndex
CREATE INDEX "PurchaseOrderItem_variationId_idx" ON "PurchaseOrderItem"("variationId");

-- AddForeignKey
ALTER TABLE "PurchaseOrderItem" ADD CONSTRAINT "PurchaseOrderItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
