-- CreateTable
CREATE TABLE "ItemPriceChange" (
    "id" SERIAL NOT NULL,
    "itemId" INTEGER NOT NULL,
    "variationId" INTEGER NOT NULL,
    "oldSellingPrice" DOUBLE PRECISION NOT NULL,
    "oldBuyingPrice" DOUBLE PRECISION NOT NULL,
    "newSellingPrice" DOUBLE PRECISION NOT NULL,
    "newBuyingPrice" DOUBLE PRECISION NOT NULL,
    "modifiedDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItemPriceChange_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ItemPriceChange" ADD CONSTRAINT "ItemPriceChange_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemPriceChange" ADD CONSTRAINT "ItemPriceChange_variationId_fkey" FOREIGN KEY ("variationId") REFERENCES "Variation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
