/*
  Warnings:

  - You are about to drop the column `chargeId` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `discountId` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `expiredDate` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `mrp` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `taxId` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `unitBuyingPrice` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `itemId` on the `SaleItem` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Item" DROP CONSTRAINT "Item_chargeId_fkey";

-- DropForeignKey
ALTER TABLE "Item" DROP CONSTRAINT "Item_discountId_fkey";

-- DropForeignKey
ALTER TABLE "Item" DROP CONSTRAINT "Item_taxId_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseOrderItem" DROP CONSTRAINT "PurchaseOrderItem_itemId_fkey";

-- DropForeignKey
ALTER TABLE "SaleItem" DROP CONSTRAINT "SaleItem_itemId_fkey";

-- DropIndex
DROP INDEX "SaleItem_itemId_idx";

-- AlterTable
ALTER TABLE "Item" DROP COLUMN "chargeId",
DROP COLUMN "discountId",
DROP COLUMN "expiredDate",
DROP COLUMN "mrp",
DROP COLUMN "price",
DROP COLUMN "taxId",
DROP COLUMN "unitBuyingPrice";

-- AlterTable
ALTER TABLE "SaleItem" DROP COLUMN "itemId",
ADD COLUMN     "variationId" INTEGER;

-- AlterTable
ALTER TABLE "TransferOrderItem" ADD COLUMN     "variationId" INTEGER;

-- AlterTable
ALTER TABLE "Variation" ADD COLUMN     "chargeId" INTEGER,
ADD COLUMN     "discountId" INTEGER,
ADD COLUMN     "expiredDate" TIMESTAMP(3),
ADD COLUMN     "inStock" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "mrp" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "taxId" INTEGER,
ADD COLUMN     "unitBuyingPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "unitSellingPrice" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "WasteItem" ADD COLUMN     "variationId" INTEGER;

-- CreateIndex
CREATE INDEX "SaleItem_variationId_idx" ON "SaleItem"("variationId");

-- AddForeignKey
ALTER TABLE "Variation" ADD CONSTRAINT "Variation_discountId_fkey" FOREIGN KEY ("discountId") REFERENCES "Discount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Variation" ADD CONSTRAINT "Variation_taxId_fkey" FOREIGN KEY ("taxId") REFERENCES "Tax"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Variation" ADD CONSTRAINT "Variation_chargeId_fkey" FOREIGN KEY ("chargeId") REFERENCES "Charge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SaleItem" ADD CONSTRAINT "SaleItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransferOrderItem" ADD CONSTRAINT "TransferOrderItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteItem" ADD CONSTRAINT "WasteItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
