/*
  Warnings:

  - You are about to drop the column `inventoryId` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `productCode` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `productName` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `qrCode` on the `Product` table. All the data in the column will be lost.
  - Added the required column `pruchaseOrderId` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_inventoryId_fkey";

-- DropIndex
DROP INDEX "Product_productCode_idx";

-- DropIndex
DROP INDEX "Product_productCode_key";

-- DropIndex
DROP INDEX "Product_qrCode_key";

-- DropIndex
DROP INDEX "Product_serialNumber_key";

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "inventoryId",
DROP COLUMN "productCode",
DROP COLUMN "productName",
DROP COLUMN "qrCode",
ADD COLUMN     "pruchaseOrderId" TEXT NOT NULL,
ALTER COLUMN "serialNumber" DROP NOT NULL,
ALTER COLUMN "manufacturingDate" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_pruchaseOrderId_fkey" FOREIGN KEY ("pruchaseOrderId") REFERENCES "ProductPurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
