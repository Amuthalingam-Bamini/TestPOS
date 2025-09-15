-- CreateTable
CREATE TABLE "Refund" (
    "id" SERIAL NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "returnedVariationId" INTEGER NOT NULL,
    "returnedQuantity" INTEGER NOT NULL,
    "changedVariationId" INTEGER NOT NULL,
    "changedQuantity" INTEGER NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "paymentAmount" DOUBLE PRECISION NOT NULL,
    "saleId" INTEGER NOT NULL,
    "oldTotal" DOUBLE PRECISION NOT NULL,
    "newTotal" DOUBLE PRECISION NOT NULL,
    "balance" DOUBLE PRECISION NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'REFUND',
    "description" TEXT,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Refund_referenceNumber_key" ON "Refund"("referenceNumber");

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
