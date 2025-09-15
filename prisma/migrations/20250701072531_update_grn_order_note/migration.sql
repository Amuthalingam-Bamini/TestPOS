/*
  Warnings:

  - You are about to drop the column `notes` on the `GRNOrder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "GRNOrder" DROP COLUMN "notes",
ADD COLUMN     "note" TEXT;
