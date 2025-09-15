/*
  Warnings:

  - You are about to drop the column `variationId` on the `Item` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Item" DROP CONSTRAINT "Item_variationId_fkey";

-- DropIndex
DROP INDEX "Item_variationId_key";

-- AlterTable
ALTER TABLE "Item" DROP COLUMN "variationId";
