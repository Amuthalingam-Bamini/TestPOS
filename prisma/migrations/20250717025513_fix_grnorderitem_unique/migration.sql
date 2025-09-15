/*
  Warnings:

  - You are about to drop the column `itemId` on the `GRNOrderItem` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[grnOrderId,variationId]` on the table `GRNOrderItem` will be added. If there are existing duplicate values, this will fail.
  - Made the column `variationId` on table `GRNOrderItem` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "GRNOrderItem" DROP CONSTRAINT "GRNOrderItem_itemId_fkey";

-- DropForeignKey
ALTER TABLE "GRNOrderItem" DROP CONSTRAINT "GRNOrderItem_variationId_fkey";

-- DropIndex
DROP INDEX "GRNOrderItem_grnOrderId_itemId_variationId_key";

-- AlterTable
ALTER TABLE "GRNOrderItem" DROP COLUMN "itemId",
ALTER COLUMN "variationId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "GRNOrderItem_grnOrderId_variationId_key" ON "GRNOrderItem"("grnOrderId", "variationId");

-- AddForeignKey
ALTER TABLE "GRNOrderItem" ADD CONSTRAINT "GRNOrderItem_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
