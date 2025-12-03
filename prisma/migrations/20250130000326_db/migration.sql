/*
  Warnings:

  - You are about to drop the column `vendorCode` on the `Inventory` table. All the data in the column will be lost.
  - You are about to drop the column `vendorName` on the `Inventory` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Inventory_vendorCode_idx";

-- DropIndex
DROP INDEX "Inventory_vendorCode_key";

-- AlterTable
ALTER TABLE "Inventory" DROP COLUMN "vendorCode",
DROP COLUMN "vendorName",
ADD COLUMN     "vendorid" TEXT;

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "vendorName" TEXT NOT NULL,
    "vendorCode" TEXT NOT NULL,
    "vendorGST" TEXT NOT NULL,
    "vendorAddress" TEXT NOT NULL,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_vendorCode_key" ON "Vendor"("vendorCode");

-- AddForeignKey
ALTER TABLE "Inventory" ADD CONSTRAINT "Inventory_vendorid_fkey" FOREIGN KEY ("vendorid") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
