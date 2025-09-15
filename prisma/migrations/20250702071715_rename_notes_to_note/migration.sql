/*
  Warnings:

  - You are about to drop the column `notes` on the `WasteManagementOrder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "WasteManagementOrder" DROP COLUMN "notes",
ADD COLUMN     "note" TEXT;
