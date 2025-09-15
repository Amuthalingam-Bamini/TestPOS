-- AlterTable
ALTER TABLE "CashDrawerTransaction" ADD COLUMN     "saleId" INTEGER;

-- CreateIndex
CREATE INDEX "CashDrawerTransaction_saleId_idx" ON "CashDrawerTransaction"("saleId");

-- AddForeignKey
ALTER TABLE "CashDrawerTransaction" ADD CONSTRAINT "CashDrawerTransaction_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;
