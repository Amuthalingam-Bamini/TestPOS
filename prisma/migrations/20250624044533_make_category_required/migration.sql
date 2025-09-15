/*
  Warnings:

  - Made the column `categoryId` on table `Item` required. This step will fail if there are existing NULL values in that column.

*/
-- Fix existing NULL categoryId by setting a default valid category ID
UPDATE "Item" SET "categoryId" = 1 WHERE "categoryId" IS NULL;

-- AlterTable
ALTER TABLE "Item" ALTER COLUMN "categoryId" SET NOT NULL;

