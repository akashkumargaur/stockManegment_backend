-- AlterTable
ALTER TABLE "Vendor" ADD COLUMN     "contactNumber" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "ranking" INTEGER DEFAULT 10;

-- CreateTable
CREATE TABLE "ProductSupplier" (
    "vendorId" INTEGER NOT NULL,
    "productTypeId" TEXT NOT NULL,
    "supplierPartNumber" TEXT,
    "leadTimeDays" INTEGER,
    "unitPrice" DOUBLE PRECISION,
    "isPreferred" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProductSupplier_pkey" PRIMARY KEY ("vendorId","productTypeId")
);

-- AddForeignKey
ALTER TABLE "ProductSupplier" ADD CONSTRAINT "ProductSupplier_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductSupplier" ADD CONSTRAINT "ProductSupplier_productTypeId_fkey" FOREIGN KEY ("productTypeId") REFERENCES "ProductType"("id") ON DELETE CASCADE ON UPDATE CASCADE;
