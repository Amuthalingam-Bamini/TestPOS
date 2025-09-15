-- CreateTable
CREATE TABLE "public"."ReceivePurchaseOrderPayment" (
    "id" SERIAL NOT NULL,
    "grnId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paidAmount" DOUBLE PRECISION NOT NULL,
    "pendingAmount" DOUBLE PRECISION NOT NULL,
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReceivePurchaseOrderPayment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."ReceivePurchaseOrderPayment" ADD CONSTRAINT "ReceivePurchaseOrderPayment_grnId_fkey" FOREIGN KEY ("grnId") REFERENCES "public"."GRNOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
