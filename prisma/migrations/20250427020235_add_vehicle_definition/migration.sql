/*
  Warnings:

  - Added the required column `vehicleTypeId` to the `VehicleModelDefinition` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "VehicleModelDefinition" ADD COLUMN     "vehicleTypeId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "VehicleModelDefinition" ADD CONSTRAINT "VehicleModelDefinition_vehicleTypeId_fkey" FOREIGN KEY ("vehicleTypeId") REFERENCES "VehicleType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
