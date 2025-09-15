-- AlterTable
ALTER TABLE "public"."SaleItem" ADD COLUMN     "chargeId" INTEGER;

-- CreateIndex
CREATE INDEX "SaleItem_chargeId_idx" ON "public"."SaleItem"("chargeId");

-- AddForeignKey
ALTER TABLE "public"."SaleItem" ADD CONSTRAINT "SaleItem_chargeId_fkey" FOREIGN KEY ("chargeId") REFERENCES "public"."Charge"("id") ON DELETE SET NULL ON UPDATE CASCADE;
