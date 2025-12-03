// // StoreController.ts
// import { Request, Response } from 'express';
// import { prismaClient } from '../lib/db';
// import ErrorHandler from '../lib/errorHandler';
// import { catchAsyncError } from "../middleware/catchAsyncError";
// import { Status, UserRole } from '@prisma/client';

// // Store Controller Functions
// export const assignRackToProduct = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { productId, rackId } = req.body;
//     const userId = req.user?.id;

//     if (!userId || !productId || !rackId) {
//         return next(new ErrorHandler("Missing required fields", 400));
//     }

//     // Verify user role
//     const user = await prismaClient.user.findUnique({
//         where: { id: userId }
//     });

//     if (!user || user.role !== UserRole.STORE) {
//         return next(new ErrorHandler("Unauthorized access", 403));
//     }

//     // Check rack capacity
//     const rack = await prismaClient.rack.findUnique({
//         where: { id: rackId },
//         include: {
//             products: true
//         }
//     });

//     if (!rack) {
//         return next(new ErrorHandler("Rack not found", 404));
//     }

//     if (rack.status === 'FULL') {
//         return next(new ErrorHandler("Rack is full", 400));
//     }

//     // Update product with rack assignment
//     const updatedProduct = await prismaClient.product.update({
//         where: { id: productId },
//         data: {
//             rackId,
//             status: Status.STORE
//         },
//         include: {
//             rack: true,
//             productType: true
//         }
//     });

//     // Update rack status if full
//     const updatedRack = await checkAndUpdateRackStatus(rackId);

//     res.status(200).json({
//         success: true,
//         message: "Product assigned to rack successfully",
//         product: updatedProduct,
//         rack: updatedRack
//     });
// });

// export const moveProduct = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { productId, newRackId } = req.body;
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     const product = await prismaClient.product.update({
//         where: { id: productId },
//         data: {
//             rackId: newRackId
//         },
//         include: {
//             rack: true
//         }
//     });

//     // Update old and new rack statuses
//     await checkAndUpdateRackStatus(newRackId);

//     res.status(200).json({
//         success: true,
//         message: "Product moved successfully",
//         product
//     });
// });

// export const getStoreInventory = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     const inventory = await prismaClient.product.findMany({
//         where: {
//             status: Status.STORE,
//             user: {
//                 warehouse: {
//                     userId
//                 }
//             }
//         },
//         include: {
//             productType: true,
//             rack: true
//         }
//     });

//     const stats = {
//         totalProducts: inventory.length,
//         byProductType: inventory.reduce((acc: any, product) => {
//             const type = product.productType.name;
//             if (!acc[type]) acc[type] = 0;
//             acc[type] += product.quantity;
//             return acc;
//         }, {}),
//         byRack: inventory.reduce((acc: any, product) => {
//             const rackNumber = product.rack?.rackNumber || 'Unassigned';
//             if (!acc[rackNumber]) acc[rackNumber] = 0;
//             acc[rackNumber] += product.quantity;
//             return acc;
//         }, {})
//     };

//     res.status(200).json({
//         success: true,
//         inventory,
//         stats
//     });
// });

// // Production Controller Functions
// export const initiateProduction = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { vehicleTypeId, chassisNumber, engineNumber } = req.body;
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     // Check if chassis number already exists
//     const existingVehicle = await prismaClient.vehicle.findUnique({
//         where: { chassisNumber }
//     });

//     if (existingVehicle) {
//         return next(new ErrorHandler("Chassis number already exists", 400));
//     }

//     // Get vehicle type and required parts
//     const vehicleType = await prismaClient.vehicleType.findUnique({
//         where: { id: vehicleTypeId },
//         include: {
//             requiredParts: {
//                 include: {
//                     productType: true
//                 }
//             }
//         }
//     });

//     if (!vehicleType) {
//         return next(new ErrorHandler("Vehicle type not found", 404));
//     }

//     // Check parts availability
//     const missingParts = await checkPartsAvailability(vehicleType.requiredParts, userId);
//     if (missingParts.length > 0) {
//         return next(new ErrorHandler(`Missing required parts: ${missingParts.join(', ')}`, 400));
//     }

//     // Create vehicle and assembly stages
//     const vehicle = await prismaClient.$transaction(async (prisma) => {
//         // Create vehicle
//         const newVehicle = await prisma.vehicle.create({
//             data: {
//                 vehicleTypeId,
//                 chassisNumber,
//                 engineNumber,
//                 userId,
//                 status: 'IN_PROGRESS'
//             }
//         });

//         // Create assembly stages
//         const stages = await Promise.all(
//             vehicleType.requiredParts.map(part => 
//                 prisma.vehicleAssemblyStage.create({
//                     data: {
//                         vehicleId: newVehicle.id,
//                         stageName: part.assemblyStage,
//                         status: 'NOT_STARTED'
//                     }
//                 })
//             )
//         );

//         return { ...newVehicle, stages };
//     });

//     res.status(201).json({
//         success: true,
//         message: "Production initiated successfully",
//         vehicle
//     });
// });

// export const updateAssemblyStage = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { stageId, status, comments, consumedParts } = req.body;
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     const stage = await prismaClient.$transaction(async (prisma) => {
//         // Update stage
//         const updatedStage = await prisma.vehicleAssemblyStage.update({
//             where: { id: stageId },
//             data: {
//                 status,
//                 comments,
//                 completedBy: userId,
//                 completionTime: status === 'COMPLETED' ? new Date() : undefined
//             }
//         });

//         // Record consumed parts
//         if (consumedParts && Array.isArray(consumedParts)) {
//             await Promise.all(consumedParts.map(part => 
//                 prisma.consumedPart.create({
//                     data: {
//                         vehicleId: updatedStage.vehicleId,
//                         productId: part.productId,
//                         quantity: part.quantity,
//                         qualityStatus: part.qualityStatus || 'PASSED',
//                         notes: part.notes
//                     }
//                 })
//             ));

//             // Update product quantities
//             await Promise.all(consumedParts.map(part =>
//                 prisma.product.update({
//                     where: { id: part.productId },
//                     data: {
//                         quantity: {
//                             decrement: part.quantity
//                         }
//                     }
//                 })
//             ));
//         }

//         return updatedStage;
//     });

//     res.status(200).json({
//         success: true,
//         message: "Assembly stage updated successfully",
//         stage
//     });
// });

// export const getProductionStatus = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;

//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }

//     const vehicles = await prismaClient.vehicle.findMany({
//         where: {
//             userId,
//             status: {
//                 in: ['IN_PROGRESS', 'AWAITING_PARTS']
//             }
//         },
//         include: {
//             vehicleType: true,
//             assemblyStages: true,
//             consumedParts: {
//                 include: {
//                     product: {
//                         include: {
//                             productType: true
//                         }
//                     }
//                 }
//             }
//         }
//     });

//     const stats = {
//         totalInProgress: vehicles.length,
//         byStatus: vehicles.reduce((acc: any, vehicle) => {
//             if (!acc[vehicle.status]) acc[vehicle.status] = 0;
//             acc[vehicle.status]++;
//             return acc;
//         }, {}),
//         byVehicleType: vehicles.reduce((acc: any, vehicle) => {
//             const type = vehicle.vehicleType.name;
//             if (!acc[type]) acc[type] = 0;
//             acc[type]++;
//             return acc;
//         }, {})
//     };

//     res.status(200).json({
//         success: true,
//         vehicles,
//         stats
//     });
// });

// // Helper Functions
// async function checkAndUpdateRackStatus(rackId: string) {
//     const rack = await prismaClient.rack.findUnique({
//         where: { id: rackId },
//         include: {
//             products: true,
//             zone: true
//         }
//     });

//     if (!rack) throw new Error("Rack not found");

//     const totalItems = rack.products.reduce((sum, product) => sum + product.quantity, 0);
//     const status = totalItems >= rack.capacity ? 'FULL' : 'ACTIVE';

//     return prismaClient.rack.update({
//         where: { id: rackId },
//         data: { status }
//     });
// }

// async function checkPartsAvailability(requiredParts: any[], userId: string) {
//     const missingParts = [];

//     for (const part of requiredParts) {
//         const availableQuantity = await prismaClient.product.aggregate({
//             where: {
//                 productTypeId: part.productTypeId,
//                 status: Status.STORE,
//                 user: {
//                     warehouse: {
//                         userId
//                     }
//                 }
//             },
//             _sum: {
//                 quantity: true
//             }
//         });

//         if (!availableQuantity._sum.quantity || availableQuantity._sum.quantity < part.quantityNeeded) {
//             missingParts.push(part.productType.name);
//         }
//     }

//     return missingParts;
// }