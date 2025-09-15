/*
  Warnings:

  - The values [WITHDRAWAL,DEPOSIT] on the enum `TransactionType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'CASHIER', 'STORE_MANAGER');

-- AlterEnum
BEGIN;
CREATE TYPE "TransactionType_new" AS ENUM ('SALE', 'REFUND');
ALTER TABLE "CashDrawerTransaction" ALTER COLUMN "type" TYPE "TransactionType_new" USING ("type"::text::"TransactionType_new");
ALTER TYPE "TransactionType" RENAME TO "TransactionType_old";
ALTER TYPE "TransactionType_new" RENAME TO "TransactionType";
DROP TYPE "TransactionType_old";
COMMIT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'CASHIER';
