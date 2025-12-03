-- CreateEnum
CREATE TYPE "VehicleCategory" AS ENUM ('TWO_WHEELER', 'THREE_WHEELER');

-- CreateTable
CREATE TABLE "VehicleModelDefinition" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "VehicleCategory" NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleModelDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelDefinitionPart" (
    "id" TEXT NOT NULL,
    "quantityRequired" INTEGER NOT NULL,
    "vehicleModelDefinitionId" TEXT NOT NULL,
    "productTypeId" TEXT NOT NULL,

    CONSTRAINT "ModelDefinitionPart_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VehicleModelDefinition_name_idx" ON "VehicleModelDefinition"("name");

-- CreateIndex
CREATE INDEX "VehicleModelDefinition_category_idx" ON "VehicleModelDefinition"("category");

-- CreateIndex
CREATE INDEX "VehicleModelDefinition_createdById_idx" ON "VehicleModelDefinition"("createdById");

-- CreateIndex
CREATE INDEX "ModelDefinitionPart_vehicleModelDefinitionId_idx" ON "ModelDefinitionPart"("vehicleModelDefinitionId");

-- CreateIndex
CREATE INDEX "ModelDefinitionPart_productTypeId_idx" ON "ModelDefinitionPart"("productTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "ModelDefinitionPart_vehicleModelDefinitionId_productTypeId_key" ON "ModelDefinitionPart"("vehicleModelDefinitionId", "productTypeId");

-- AddForeignKey
ALTER TABLE "VehicleModelDefinition" ADD CONSTRAINT "VehicleModelDefinition_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelDefinitionPart" ADD CONSTRAINT "ModelDefinitionPart_vehicleModelDefinitionId_fkey" FOREIGN KEY ("vehicleModelDefinitionId") REFERENCES "VehicleModelDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelDefinitionPart" ADD CONSTRAINT "ModelDefinitionPart_productTypeId_fkey" FOREIGN KEY ("productTypeId") REFERENCES "ProductType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
