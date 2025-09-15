-- DropForeignKey
ALTER TABLE "ItemPriceChange" DROP CONSTRAINT "ItemPriceChange_variationId_fkey";

-- AlterTable
ALTER TABLE "ItemPriceChange" ALTER COLUMN "variationId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "ItemPriceChange" ADD CONSTRAINT "ItemPriceChange_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
