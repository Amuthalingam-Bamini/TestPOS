-- CreateEnum
CREATE TYPE "PaymentMethodType" AS ENUM ('CASH', 'CREDIT', 'SPLIT', 'ONLINE', 'OTHER', 'WALLET', 'NO_SALE');

-- CreateTable
CREATE TABLE "AdminPaymentMethod" (
    "id" SERIAL NOT NULL,
    "label" TEXT NOT NULL,
    "paymentMethod" "PaymentMethodType" NOT NULL,
    "position" INTEGER NOT NULL,
    "adminId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifiedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminPaymentMethod_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdminPaymentMethod_adminId_idx" ON "AdminPaymentMethod"("adminId");

-- AddForeignKey
ALTER TABLE "AdminPaymentMethod" ADD CONSTRAINT "AdminPaymentMethod_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
