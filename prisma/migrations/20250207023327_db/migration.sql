/*
  Warnings:

  - A unique constraint covering the columns `[productcode]` on the table `ProductType` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `productcode` to the `ProductType` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProductType" ADD COLUMN     "productcode" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ProductType_productcode_key" ON "ProductType"("productcode");
