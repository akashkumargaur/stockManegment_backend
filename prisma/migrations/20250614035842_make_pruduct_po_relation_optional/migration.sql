-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_pruchaseOrderId_fkey";

-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "pruchaseOrderId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_pruchaseOrderId_fkey" FOREIGN KEY ("pruchaseOrderId") REFERENCES "ProductPurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
