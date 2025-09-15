-- DropForeignKey
ALTER TABLE "public"."TransferOrderItem" DROP CONSTRAINT "TransferOrderItem_transferOrderId_fkey";

-- AddForeignKey
ALTER TABLE "public"."TransferOrderItem" ADD CONSTRAINT "TransferOrderItem_transferOrderId_fkey" FOREIGN KEY ("transferOrderId") REFERENCES "public"."TransferOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
