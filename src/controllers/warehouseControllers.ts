import { Request, Response } from 'express';
import { prismaClient } from '../lib/db';
import ErrorHandler from '../lib/errorHandler';
import { catchAsyncError } from "../middleware/catchAsyncError";
import { ZoneType, RackStatus } from '@prisma/client';

interface ProductNameInput {
    number: string;
    name: string;
  }

// Create new warehouse
// export const createWarehouse = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { name, location, capacity } = req.body;
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     if (!name || !location || !capacity ) {
//         return next(new ErrorHandler("Please provide all required fields", 400));
//     }

//     // Check if user already has a warehouse assigned
//     const existingWarehouse = await prismaClient.warehouse.findUnique({
//         where: { userId }
//     });

//     if (existingWarehouse) {
//         return next(new ErrorHandler("User already has a warehouse assigned", 400));
//     }

//     const warehouse = await prismaClient.warehouse.create({
//         data: {
//             name,
//             locati on,
//             capacity,
//             userId
//         }
//     });

//     res.status(201).json({
//         success: true,
//         message: "Warehouse created successfully",
//         warehouse
//     });
// });

// Get warehouse details
export const getWarehouseDetails = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId },
        include: {
            zones: {
                include: {
                    racks: true
                }
            }
        }
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found", 404));
    }

    res.status(200).json({
        success: true,
        warehouse
    });
});

// Create zone in warehouse
export const createZone = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const { name, type, capacity } = req.body;
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    if (!name || !type || !capacity) {
        return next(new ErrorHandler("Please provide all required fields", 400));
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId }
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found", 404));
    }

    const zone = await prismaClient.zone.create({
        data: {
            name,
            type: type as ZoneType,
            capacity,
            warehouseId: warehouse.id
        }
    });

    res.status(201).json({
        success: true,
        message: "Zone created successfully",
        zone
    });
});

// Get all zones in warehouse
export const getWarehouseZones = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId },
        include: {
            zones: {
                include: {
                    racks: {
                        select: {
                            id: true,
                            rackNumber: true,
                            capacity: true,
                            status: true,
                            products: {
                                select: {
                                    id: true,
                                    quantity: true,
                                    status: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found", 404));
    }

    res.status(200).json({
        success: true,
        zones: warehouse.zones
    });
});

// Create rack in zone
export const createRack = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const { zoneId, rackNumber, capacity } = req.body;
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    if (!zoneId || !rackNumber || !capacity) {
        return next(new ErrorHandler("Please provide all required fields", 404));
    }

    // Verify zone belongs to user's warehouse
    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId },
        include: {
            zones: {
                where: { id: zoneId }
            }
        }
    });

    if (!warehouse || warehouse.zones.length === 0) {
        return next(new ErrorHandler("Zone not found in your warehouse", 404));
    }

    // Check if rack number already exists
    const existingRack = await prismaClient.rack.findUnique({
        where: { rackNumber }
    });

    if (existingRack) {
        return next(new ErrorHandler("Rack number already exists", 400));
    }

    const rack = await prismaClient.rack.create({
        data: {
            rackNumber,
            capacity,
            zoneId,
            status: RackStatus.ACTIVE
        }
    });

    res.status(201).json({
        success: true,
        message: "Rack created successfully",
        rack
    });
});

// Update rack status
export const updateRackStatus = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const { rackId, status } = req.body;
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    if (!rackId || !status) {
        return next(new ErrorHandler("Please provide rack ID and status", 400));
    }

    // Verify rack belongs to user's warehouse
    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId },
        include: {
            zones: {
                include: {
                    racks: {
                        where: { id: rackId }
                    }
                }
            }
        }
    });

    if (!warehouse || !warehouse.zones.some(zone => zone.racks.length > 0)) {
        return next(new ErrorHandler("Rack not found in your warehouse", 404));
    }

    const rack = await prismaClient.rack.update({
        where: { id: rackId },
        data: { status: status as RackStatus }
    });

    res.status(200).json({
        success: true,
        message: "Rack status updated successfully",
        rack
    });
});

// Get warehouse capacity statistics
export const getWarehouseStats = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const userId = req.user?.id;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId },
        include: {
            zones: {
                include: {
                    racks: {
                        include: {
                            products: {
                                select: {
                                    quantity: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found", 404));
    }

    const stats = {
        totalCapacity: warehouse.capacity,
        zoneStats: warehouse.zones.map(zone => ({
            zoneName: zone.name,
            zoneType: zone.type,
            zoneCapacity: zone.capacity,
            rackCount: zone.racks.length,
            activeRacks: zone.racks.filter(rack => rack.status === 'ACTIVE').length,
            totalProducts: zone.racks.reduce((acc, rack) => 
                acc + rack.products.reduce((sum, product) => sum + product.quantity, 0), 0)
        })),
        totalRacks: warehouse.zones.reduce((acc, zone) => acc + zone.racks.length, 0),
        activeRacks: warehouse.zones.reduce((acc, zone) => 
            acc + zone.racks.filter(rack => rack.status === 'ACTIVE').length, 0),
        maintenanceRacks: warehouse.zones.reduce((acc, zone) => 
            acc + zone.racks.filter(rack => rack.status === 'MAINTENANCE').length, 0),
        fullRacks: warehouse.zones.reduce((acc, zone) => 
            acc + zone.racks.filter(rack => rack.status === 'FULL').length, 0)
    };

    res.status(200).json({
        success: true,
        stats
    });
});

// set product names
export const ProductNameController  = catchAsyncError(async (req: Request, res: Response, next: any) => {
    const userId = req.user?.id;
    const warehouseId=req.user?.warehouse.warehouseId;
    const products: ProductNameInput[] = req.body;

    if (!userId) {
        return next(new ErrorHandler("User not authenticated", 401));
    }

    if (!Array.isArray(products)) {
        return res.status(400).json({ 
          error: 'Input should be an array of products' 
        });
      }

      const results = await prismaClient.productName.createMany({
        data: products.map(product => ({
            warehouseId ,
          name: `${product.name}`.trim(),
          addedBy: req.user.id  // Assuming you have user info in request
        })),
        skipDuplicates: true // Skip if name already exists
      });

    

    res.status(200).json({
        success: true,
        results
    });
});

export const calculateMrpReport = catchAsyncError(async (req: Request, res: Response, next: Function) => {
        console.log("Calculating MRP Report...");
    // The production plan sent from the frontend, e.g., { "vehicleTypeId_1": 10, "vehicleTypeId_2": 5 }
    const productionPlan: { [vehicleTypeId: string]: number } = req.body;

    if (!productionPlan || Object.keys(productionPlan).length === 0) {
        // Using return instead of next(new ErrorHandler(...)) to send a clean JSON error
        return res.status(400).json({
            success: false,
            message: 'Production plan is empty or invalid.'
        });
    }

    // --- Stage 1: Aggregate Total Required Parts ---
    // We use a Map to efficiently store the total quantity needed for each unique part.
    const totalPartsRequired = new Map<string, number>();
    const allVehicleTypeIds = Object.keys(productionPlan);

    // Fetch all required vehicle types and their parts in a single, efficient query.
    const vehicleTypesInPlan = await prismaClient.vehicleType.findMany({
        where: { id: { in: allVehicleTypeIds } },
        include: { requiredParts: true }
    });
    
    // Calculate the total required quantity for each part.
    for (const vehicleType of vehicleTypesInPlan) {
        const quantityToProduce = productionPlan[vehicleType.id];
        for (const part of vehicleType.requiredParts) {
            const totalNeededForPart = part.quantityNeeded * quantityToProduce;
            const currentTotal = totalPartsRequired.get(part.productTypeId) || 0;
            totalPartsRequired.set(part.productTypeId, currentTotal + totalNeededForPart);
        }
    }

    // --- Stage 2: Get Inventory, Supplier, and Part Details in Bulk ---
    const allRequiredProductTypeIds = Array.from(totalPartsRequired.keys());
    if (allRequiredProductTypeIds.length === 0) {
        return res.status(200).json({ success: true, mrpReport: [] }); // Return empty if no parts are needed
    }

    // A) Get current stock levels for all required parts at once.
    const stockLevels = await prismaClient.product.groupBy({
        by: ['productTypeId'],
        where: { productTypeId: { in: allRequiredProductTypeIds } },
        _sum: { quantity: true },
    });
    const stockMap = new Map(stockLevels.map(item => [item.productTypeId, item._sum.quantity || 0]));

    // B) Get all possible suppliers for all required parts at once.
    const suppliers = await prismaClient.productSupplier.findMany({
        where: { productTypeId: { in: allRequiredProductTypeIds } },
        include: {
            vendor: { select: { vendorName: true, email: true } },
        },
    });

    // C) Get the details (name, code, unit) for all required parts at once.
    const productTypeDetails = await prismaClient.productType.findMany({
        where: { id: { in: allRequiredProductTypeIds } },
        select: { id: true, name: true, productcode: true, unit: true }
    });
    const productTypeMap = new Map(productTypeDetails.map(pt => [pt.id, pt]));

    // --- Stage 3: Assemble the Final MRP Report ---
    const mrpReport = [];

    for (const [productTypeId, required] of totalPartsRequired.entries()) {
        const inStock = stockMap.get(productTypeId) || 0;
        const details = productTypeMap.get(productTypeId);
        const partSuppliers = suppliers.filter(s => s.productTypeId === productTypeId);

        mrpReport.push({
            productTypeId,
            productTypeName: details?.name || 'Unknown Part',
            productTypeCode: details?.productcode || 'N/A',
            unit: details?.unit || 'unit',
            required,
            inStock,
            shortfall: Math.max(0, required - inStock),
            suppliers: partSuppliers,
        });
    }
    
    // Sort the final report by the highest shortfall first.
    mrpReport.sort((a, b) => b.shortfall - a.shortfall);

    // Send the final response, matching your desired style.
    res.status(200).json({
        success: true,
        mrpReport: mrpReport,
    });
});

export const deleteVendor = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const userId = req.user?.id;
    const { vendorId } = req.params;

    if (!vendorId) {
        return next(new ErrorHandler("Vendor ID is required in the URL.", 400));
    }

    const vendorIdAsNumber = parseInt(vendorId, 10);

    if (isNaN(vendorIdAsNumber)) {
        return next(new ErrorHandler("Invalid Vendor ID format. ID must be a number.", 400));
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId: userId },
        select: { id: true }
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found for the user.", 404));
    }

    try {
        // Step 1: Check for the vendor's existence in the correct warehouse.
        const vendor = await prismaClient.vendor.findFirst({
            where: {
                id: vendorIdAsNumber,
                warehouseId: warehouse.id
            }
        });

        if (!vendor) {
            return next(new ErrorHandler(`Vendor with ID ${vendorIdAsNumber} not found in your warehouse.`, 404));
        }

        // --- NEW & CRUCIAL STEP ---
        // Step 2: Check for related purchase orders BEFORE attempting to delete.
        const relatedPurchaseOrdersCount = await prismaClient.productPurchaseOrder.count({
            where: {
                vendorId: vendorIdAsNumber,
            }
        });

        // If related records exist, block the deletion.
        if (relatedPurchaseOrdersCount > 0) {
            // Use 409 Conflict status code, which is perfect for this situation.
            return next(new ErrorHandler(
                `Cannot delete vendor. It is associated with ${relatedPurchaseOrdersCount} purchase order(s).`, 
                409 // Conflict
            ));
        }

        // Step 3: If no related records are found, proceed with deletion.
        await prismaClient.vendor.delete({
            where: {
                id: vendorIdAsNumber,
            }
        });

        res.status(200).json({
            success: true,
            message: "Vendor deleted successfully."
        });

    } catch (error: any) {
        console.error("Delete vendor database error:", error);
        return next(new ErrorHandler('Failed to delete vendor from database.', 500));
    }
});

export const deleteProducttype = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const userid = req.user?.id; // Assuming user ID is the warehouse ID
    const {productId} = req.params;

    // --- Validation ---
    // 1. Required fields
    if(!productId) {
        return next(new ErrorHandler("Vendor ID is required.", 400));
    }

    // 3. Check if vendor code already exists (case-insensitive check might be better)
    // const existingVendor = await prismaClient.vendor.findUnique({
    //     // Case-insensitive check is often preferred for codes
    //     where: { vendorCode: trimmedVendorCode }
    //     // For truly case-insensitive, you might need Prisma's `mode: 'insensitive'` if your DB supports it:
    //     // where: { vendorCode: { equals: trimmedVendorCode, mode: 'insensitive' } }
    // });

    // if (existingVendor) {
    //     // Customize error message if needed
    //     return next(new ErrorHandler(`Vendor with code '${trimmedVendorCode}' already exists.`, 409)); // 409 Conflict is appropriate
    // }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId: userid },
        select: { id: true } // Select only the ID to use in creation
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found for the user.", 404));
    }
    // 4. --- Create Vendor ---
    try {
        const vendor = await prismaClient.productType.findFirst({
            where: {
                id: productId,
                warehouseId: warehouse.id // Ensure the vendor belongs to the user's warehouse
            }
        });

        if (!vendor) {
            return next(new ErrorHandler(`product with ID ${productId} not found in your warehouse.`, 404));
        }

        await prismaClient.productType.delete({
            where: { id: productId }
        });

        res.status(201).json({
            success: true,
            message: "product deleted  successfully.",
            vendor 
        });

    } catch (error: any) {
        if (error.code === 'P2002') { // Unique constraint failed (maybe name if you added unique index)
             const target = error.meta?.target?.join(', ');
             return next(new ErrorHandler(`Unique constraint violation on field(s): ${target}.`, 409));
        }
        console.error("Create vendor database error:", error);
        return next(new ErrorHandler('Failed to create vendor in database.', 500));
    }
});
