/*
  Warnings:

  - The values [STORAGE,ASSEMBLY] on the enum `ZoneType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `type` on the `Warehouse` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ZoneType_new" AS ENUM ('RECEIVING', 'RAW_STORAGE', 'ASSEMBLY_LINE', 'WIP_STORAGE', 'QC', 'FINISHED_STORAGE', 'SPARE_STORAGE', 'DISPATCH');
ALTER TABLE "Zone" ALTER COLUMN "type" TYPE "ZoneType_new" USING ("type"::text::"ZoneType_new");
ALTER TYPE "ZoneType" RENAME TO "ZoneType_old";
ALTER TYPE "ZoneType_new" RENAME TO "ZoneType";
DROP TYPE "ZoneType_old";
COMMIT;

-- DropIndex
DROP INDEX "Warehouse_type_idx";

-- AlterTable
ALTER TABLE "Warehouse" DROP COLUMN "type";

-- DropEnum
DROP TYPE "WarehouseType";

-- CreateTable
CREATE TABLE "ProductName" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "addedBy" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ProductName_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WarehouseAssignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "warehouseId" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WarehouseAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductName_name_key" ON "ProductName"("name");

-- CreateIndex
CREATE INDEX "ProductName_name_idx" ON "ProductName"("name");

-- CreateIndex
CREATE INDEX "WarehouseAssignment_userId_idx" ON "WarehouseAssignment"("userId");

-- CreateIndex
CREATE INDEX "WarehouseAssignment_warehouseId_idx" ON "WarehouseAssignment"("warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "WarehouseAssignment_userId_warehouseId_role_key" ON "WarehouseAssignment"("userId", "warehouseId", "role");

-- AddForeignKey
ALTER TABLE "ProductName" ADD CONSTRAINT "ProductName_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarehouseAssignment" ADD CONSTRAINT "WarehouseAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WarehouseAssignment" ADD CONSTRAINT "WarehouseAssignment_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
