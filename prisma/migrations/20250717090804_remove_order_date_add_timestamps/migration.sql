/*
  Warnings:

  - You are about to drop the column `orderDate` on the `WasteManagementOrder` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `WasteManagementOrder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "WasteManagementOrder" DROP COLUMN "orderDate",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
