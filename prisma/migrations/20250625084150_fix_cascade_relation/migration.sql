/*
  Warnings:

  - A unique constraint covering the columns `[variationId]` on the table `Item` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Variation" DROP CONSTRAINT "Variation_itemId_fkey";

-- CreateIndex
CREATE UNIQUE INDEX "Item_variationId_key" ON "Item"("variationId");

-- AddForeignKey
ALTER TABLE "Variation" ADD CONSTRAINT "Variation_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
