/*
  Warnings:

  - A unique constraint covering the columns `[grnOrderId,itemId,variationId]` on the table `GRNOrderItem` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "GRNOrderItem_grnOrderId_itemId_variationId_key" ON "GRNOrderItem"("grnOrderId", "itemId", "variationId");
