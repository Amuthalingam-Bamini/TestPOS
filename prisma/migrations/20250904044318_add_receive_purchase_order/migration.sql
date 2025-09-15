-- CreateTable
CREATE TABLE "public"."ReceivePurchaseOrder" (
    "id" SERIAL NOT NULL,
    "purchaseOrderId" INTEGER NOT NULL,
    "variationName" TEXT NOT NULL,
    "unitSellingPrice" DOUBLE PRECISION NOT NULL,
    "orderedQuantity" INTEGER NOT NULL,
    "previouslyReceived" INTEGER NOT NULL DEFAULT 0,
    "receivedQuantity" INTEGER NOT NULL,
    "totalAmount" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReceivePurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."ReceivePurchaseOrder" ADD CONSTRAINT "ReceivePurchaseOrder_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "public"."PurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
