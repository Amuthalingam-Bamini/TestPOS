/*
  Warnings:

  - You are about to drop the column `adjustment` on the `WasteItem` table. All the data in the column will be lost.
  - You are about to drop the column `itemId` on the `WasteItem` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `WasteItem` table. All the data in the column will be lost.
  - You are about to drop the column `note` on the `WasteManagementOrder` table. All the data in the column will be lost.
  - Added the required column `adjustmentStock` to the `WasteItem` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."WasteItem" DROP CONSTRAINT "WasteItem_itemId_fkey";

-- AlterTable
ALTER TABLE "public"."WasteItem" DROP COLUMN "adjustment",
DROP COLUMN "itemId",
DROP COLUMN "quantity",
ADD COLUMN     "adjustmentStock" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."WasteManagementOrder" DROP COLUMN "note",
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "orderDate" TIMESTAMP(3),
ALTER COLUMN "shipTo" DROP NOT NULL,
ALTER COLUMN "approver" DROP NOT NULL;
