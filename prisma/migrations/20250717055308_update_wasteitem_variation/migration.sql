/*
  Warnings:

  - Made the column `variationId` on table `WasteItem` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "WasteItem" DROP CONSTRAINT "WasteItem_itemId_fkey";

-- DropForeignKey
ALTER TABLE "WasteItem" DROP CONSTRAINT "WasteItem_variationId_fkey";

-- AlterTable
ALTER TABLE "WasteItem" ALTER COLUMN "itemId" DROP NOT NULL,
ALTER COLUMN "variationId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "WasteItem" ADD CONSTRAINT "WasteItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteItem" ADD CONSTRAINT "WasteItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE SET NULL ON UPDATE CASCADE;
