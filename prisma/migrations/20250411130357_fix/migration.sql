/*
  Warnings:

  - The `vendorid` column on the `Inventory` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `Vendor` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Vendor` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- DropForeignKey
ALTER TABLE "Inventory" DROP CONSTRAINT "Inventory_vendorid_fkey";

-- AlterTable
ALTER TABLE "Inventory" DROP COLUMN "vendorid",
ADD COLUMN     "vendorid" INTEGER;

-- AlterTable
ALTER TABLE "Vendor" DROP CONSTRAINT "Vendor_pkey",
ADD COLUMN     "accountnumber" TEXT,
ADD COLUMN     "bankname" TEXT,
ADD COLUMN     "ifsccode" TEXT,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id");

-- AddForeignKey
ALTER TABLE "Inventory" ADD CONSTRAINT "Inventory_vendorid_fkey" FOREIGN KEY ("vendorid") REFERENCES "Vendor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
