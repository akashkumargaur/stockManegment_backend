"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectProducts = exports.getProductsByStatus = exports.getInventories = void 0;
const db_1 = require("../lib/db");
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const catchAsyncError_1 = require("../middleware/catchAsyncError");
const client_1 = require("@prisma/client");
// Create new inventory entry
// export const createInventory = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { 
//         vendorName, 
//         vendorCode, 
//         lotNumber, 
//         billNumber, 
//         billDate, 
//         totalValue,
//         products 
//     } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     // Validate user role
//     const user = await prismaClient.user.findUnique({
//         where: { id: userId },
//         include: { warehouse: true }
//     });
//     if (!user || user.role !== UserRole.INWARDING) {
//         return next(new ErrorHandler("Unauthorized access", 403));
//     }
//     if (!user.warehouse) {
//         return next(new ErrorHandler("No warehouse assigned to user", 400));
//     }
//     // Create inventory
//     const inventory = await prismaClient.inventory.create({
//         data: {
//             vendorName,
//             vendorCode,
//             lotNumber,
//             billNumber,
//             billDate: new Date(billDate),
//             totalValue,
//             status: Status.INWARDING,
//             warehouseId: user.warehouse.id,
//             userId
//         }
//     });
//     res.status(201).json({
//         success: true,
//         message: "Inventory created successfully",
//         inventory
//     });
// });
// export const createInventoryWithProducts = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const {
//         vendorid,
//         lotNumber,
//         billNumber,
//         billDate,
//         products
//     } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     // Validate user role and warehouse assignment
//     const user = await prismaClient.warehouseAssignment.findFirst({
//         where: { userId:userId },
//         include: {
//             warehouse: {
//                 include: {
//                     zones: {
//                         where: {
//                             type: 'RECEIVING'
//                         }
//                     }
//                 }
//             }
//         }
//     });
//     if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.INWARDING)) {
//         return next(new ErrorHandler("Unauthorized access", 403));
//     }
//     if (!user.warehouse) {
//         return next(new ErrorHandler("No warehouse assigned to user", 400));
//     }
//     // Get receiving zone and available rack
//     const receivingZone = user.warehouse.zones[0];
//     if (!receivingZone) {
//         return next(new ErrorHandler("No receiving zone found in warehouse", 400));
//     }
//     const availableRack = await prismaClient.rack.findFirst({
//         where: {
//             zoneId: receivingZone.id,
//             status: 'ACTIVE'
//         }
//     });
//     if (!availableRack) {
//         return next(new ErrorHandler("No available racks in receiving zone", 400));
//     }
//     // Verify product types exist
//     // const productTypeIds = [...new Set<string>(products.map((p: IncomingProduct) => p.productTypeId))];
//     // const productTypes = await prismaClient.productType.findMany({
//     //     where: {
//     //         id: {
//     //             in: productTypeIds
//     //         }
//     //     }
//     // });
//     // if (productTypes.length !== productTypeIds.length) {
//     //     return next(new ErrorHandler("Some product types not found", 400));
//     // }
//     // Verify serial numbers and product codes are unique
//     const serialNumbers = products.map((p: IncomingProduct) => p.serialNumber);
//     const productCodes = products.map((p: IncomingProduct) => p.productCode);
//     const existingProducts = await prismaClient.product.findMany({
//         where: {
//             OR: [
//                 { serialNumber: { in: serialNumbers } },
//                 { productCode: { in: productCodes } }
//             ]
//         }
//     });
//     if (existingProducts.length > 0) {
//         return next(new ErrorHandler("Duplicate serial numbers or product codes found", 400));
//     }
//     // Calculate total value
//     const totalValue = products.reduce((sum: number, product: IncomingProduct) => 
//         sum + (product.price * product.quantity), 0);
//     // Create inventory and products in a transaction
//     const result = await prismaClient.$transaction(async (prisma) => {
//         // Create inventory
//         const inventory = await prisma.inventory.create({
//             data: {
//                 vendorid,
//                 lotNumber,
//                 billNumber,
//                 billDate: new Date(billDate),
//                 totalValue,
//                 status: Status.INWARDING,
//                 warehouseId: user.warehouse!.id,
//                 userId
//             }
//         });
//         // Create products with QR codes
//         const createdProducts = await Promise.all(
//             products.map(async (product: IncomingProduct) => {
//                 // const qrCode = await generateQRCode({
//                 //     productId: '', // Will be updated after creation
//                 //     serialNumber: product.serialNumber,
//                 //     productCode: product.productCode,
//                 //     productName: product.productName,
//                 //     manufacturingDate: new Date(product.manufacturingDate)
//                 // });
//                 const createdProduct = await prisma.product.create({
//                     data: {
//                         productTypeId: product.productTypeId,
//                         productName: product.productName,
//                         productCode: product.productCode,
//                         serialNumber: product.serialNumber,
//                         quantity: product.quantity,
//                         manufacturingDate: new Date(product.manufacturingDate),
//                         expiryDate: product.expiryDate ? new Date(product.expiryDate) : null,
//                         price: product.price,
//                         status: Status.INWARDING,
//                         rackId: availableRack.id,
//                         inventoryId: inventory.id,
//                         userId
//                     }
//                 });
//                 // Update QR code with actual product ID
//                 // const updatedQRCode = await generateQRCode({
//                 //     productId: createdProduct.id,
//                 //     serialNumber: createdProduct.serialNumber,
//                 //     productCode: createdProduct.productCode,
//                 //     productName: createdProduct.productName,
//                 //     manufacturingDate: createdProduct.manufacturingDate
//                 // });
//                 // return prisma.product.update({
//                 //     where: { id: createdProduct.id },
//                 //     data: { qrCode: updatedQRCode }
//                 // });
//             })
//         );
//         return { inventory, products: createdProducts };
//     });
//     res.status(201).json({
//         success: true,
//         message: "Inventory and products created successfully",
//         data: result
//     });
// });
// Add products to inventory
// export const addProductsToInventory = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { inventoryId, products } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     if (!products || !Array.isArray(products) || products.length === 0) {
//         return next(new ErrorHandler("Please provide products array", 400));
//     }
//     // Verify inventory belongs to user's warehouse
//     const inventory = await prismaClient.inventory.findFirst({
//         where: {
//             id: inventoryId,
//             userId
//         }
//     });
//     if (!inventory) {
//         return next(new ErrorHandler("Inventory not found", 404));
//     }
//     // Create products with QR codes
//     const createdProducts = await Promise.all(
//         products.map(async (product: any) => {
//             const qrCode = await generateQRCode(product.serialNumber);
//             return prismaClient.product.create({
//                 data: {
//                     productTypeId: product.productTypeId,
//                     productName: product.productName,
//                     productCode: product.productCode,
//                     serialNumber: product.serialNumber,
//                     quantity: product.quantity,
//                     manufacturingDate: new Date(product.manufacturingDate),
//                     expiryDate: product.expiryDate ? new Date(product.expiryDate) : null,
//                     price: product.price,
//                     status: Status.INWARDING,
//                     qrCode,
//                     inventoryId,
//                     userId
//                 }
//             });
//         })
//     );
//     res.status(200).json({
//         success: true,
//         message: "Products added successfully",
//         products: createdProducts
//     });
// });
// export const addProductsToInventory = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { inventoryId, products } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     if (!products || !Array.isArray(products) || products.length === 0) {
//         return next(new ErrorHandler("Please provide products array", 400));
//     }
//     // Verify inventory belongs to user's warehouse
//     const inventory = await prismaClient.inventory.findFirst({
//         where: {
//             id: inventoryId,
//             userId
//         },
//         include: {
//             warehouse: {
//                 include: {
//                     zones: {
//                         where: {
//                             type: 'RECEIVING'
//                         }
//                     }
//                 }
//             }
//         }
//     });
//     if (!inventory) {
//         return next(new ErrorHandler("Inventory not found", 404));
//     }
//     // Get receiving zone
//     const receivingZone = inventory.warehouse.zones[0];
//     if (!receivingZone) {
//         return next(new ErrorHandler("No receiving zone found in warehouse", 400));
//     }
//     // Find available rack in receiving zone
//     const availableRack = await prismaClient.rack.findFirst({
//         where: {
//             zoneId: receivingZone.id,
//             status: 'ACTIVE'
//         }
//     });
//     if (!availableRack) {
//         return next(new ErrorHandler("No available racks in receiving zone", 400));
//     }
//     // Verify product types exist
//     const productTypeIds = [...new Set(products.map(p => p.productTypeId))];
//     const productTypes = await prismaClient.productType.findMany({
//         where: {
//             id: {
//                 in: productTypeIds
//             }
//         }
//     });
//     if (productTypes.length !== productTypeIds.length) {
//         return next(new ErrorHandler("Some product types not found", 400));
//     }
//     // Verify serial numbers and product codes are unique
//     const serialNumbers = products.map(p => p.serialNumber);
//     const productCodes = products.map(p => p.productCode);
//     const existingProducts = await prismaClient.product.findMany({
//         where: {
//             OR: [
//                 { serialNumber: { in: serialNumbers } },
//                 { productCode: { in: productCodes } }
//             ]
//         }
//     });
//     if (existingProducts.length > 0) {
//         return next(new ErrorHandler("Duplicate serial numbers or product codes found", 400));
//     }
//     let totalInventoryValue = inventory.totalValue;
//     // Create products with QR codes
//     const createdProducts = await prismaClient.$transaction(
//         async (prisma) => {
//             const products_created = await Promise.all(
//                 products.map(async (product: any) => {
//                     const qrCode = await generateQRCode({
//                         productId: '', // Will be updated after creation
//                         serialNumber: product.serialNumber,
//                         productCode: product.productCode,
//                         productName: product.productName,
//                         manufacturingDate: new Date(product.manufacturingDate)
//                     });
//                     const createdProduct = await prisma.product.create({
//                         data: {
//                             productTypeId: product.productTypeId,
//                             productName: product.productName,
//                             productCode: product.productCode,
//                             serialNumber: product.serialNumber,
//                             quantity: product.quantity,
//                             manufacturingDate: new Date(product.manufacturingDate),
//                             expiryDate: product.expiryDate ? new Date(product.expiryDate) : null,
//                             price: product.price,
//                             status: Status.INWARDING,
//                             rackId: availableRack.id,
//                             qrCode,
//                             inventoryId,
//                             userId
//                         }
//                     });
//                     // Update QR code with actual product ID
//                     const updatedQRCode = await generateQRCode({
//                         productId: createdProduct.id,
//                         serialNumber: createdProduct.serialNumber,
//                         productCode: createdProduct.productCode,
//                         productName: createdProduct.productName,
//                         manufacturingDate: createdProduct.manufacturingDate
//                     });
//                     const finalProduct = await prisma.product.update({
//                         where: { id: createdProduct.id },
//                         data: { qrCode: updatedQRCode }
//                     });
//                     totalInventoryValue += product.price * product.quantity;
//                     return finalProduct;
//                 })
//             );
//             // Update inventory total value
//             await prisma.inventory.update({
//                 where: { id: inventoryId },
//                 data: { totalValue: totalInventoryValue }
//             });
//             return products_created;
//         }
//     );
//     res.status(200).json({
//         success: true,
//         message: "Products added successfully",
//         products: createdProducts
//     });
// });
// Get all inventories for user's warehouse
exports.getInventories = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("User not authenticated", 401));
    }
    const inventories = yield db_1.prismaClient.product.findMany({
        where: { status: { in: [client_1.Status.INWARDING] } },
        include: {
            productType: true,
            pruchaseOrder: {
                include: {
                    vendor: true
                }
            },
        }
    });
    res.status(200).json({
        success: true,
        inventories
    });
}));
exports.getProductsByStatus = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("User not authenticated", 401));
    }
    // 1. Get the status name from the route parameter
    const statusNameParam = req.params.statusName;
    if (!statusNameParam) {
        // This technically shouldn't happen with a well-defined route, but good practice
        return next(new errorHandler_1.default("Status parameter is missing in the URL.", 400));
    }
    // 2. Validate the provided status name against the Status enum values
    // Get the array of valid enum string values: ["INWARDING", "Pre_QUALITY_CONTROL", ...]
    const validStatuses = Object.values(client_1.Status);
    // Check if the parameter from the URL is one of the valid enum values
    if (!validStatuses.includes(statusNameParam)) {
        // If not valid, return an error
        return next(new errorHandler_1.default(`Invalid status value provided: '${statusNameParam}'. Valid statuses are: ${validStatuses.join(', ')}`, 400 // Bad Request
        ));
    }
    // 3. Cast the validated string parameter to the Status enum type for Prisma
    const requestedStatus = statusNameParam;
    // 4. Fetch the products using the validated status
    const products = yield db_1.prismaClient.product.findMany({
        where: {
            status: requestedStatus // Filter by the validated status from the URL
            // Optional: Filter by user if necessary
            // userId: userId,
        },
        include: {
            productType: true,
            pruchaseOrder: {
                include: {
                    vendor: true
                }
            },
            // Include other relations if needed, e.g., user, rack
            // user: { select: { id: true, name: true } }, // Example
            // rack: { select: { id: true, rackNumber: true } } // Example
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
    // 5. Send the response
    res.status(200).json({
        success: true,
        status: requestedStatus, // Echo back the status that was queried
        count: products.length, // Provide the count of found items
        products: products // Send the array of found products
    });
}));
// Get single inventory details
// export const getInventoryDetails = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { inventoryId } = req.params;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const inventory = await prismaClient.inventory.findFirst({
//         where: {
//             id: inventoryId,
//             userId
//         },
//         include: {
//             products: {
//                 include: {
//                     productType: true,
//                     rack: true
//                 }
//             }
//         }
//     });
//     if (!inventory) {
//         return next(new ErrorHandler("Inventory not found", 404));
//     }
//     res.status(200).json({
//         success: true,
//         inventory
//     });
// });
// Update inventory status
// export const updateInventoryStatus = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { inventoryId, status } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const inventory = await prismaClient.inventory.findFirst({
//         where: {
//             id: inventoryId,
//             userId
//         }
//     });
//     if (!inventory) {
//         return next(new ErrorHandler("Inventory not found", 404));
//     }
//     // Update inventory and all its products status
//     const updatedInventory = await prismaClient.$transaction([
//         prismaClient.inventory.update({
//             where: { id: inventoryId },
//             data: { status: status as Status }
//         }),
//         prismaClient.product.updateMany({
//             where: { inventoryId },
//             data: { status: status as Status }
//         })
//     ]);
//     res.status(200).json({
//         success: true,
//         message: "Inventory status updated successfully",
//         inventory: updatedInventory[0]
//     });
// });
// Get inventory statistics
// export const getInventoryStats = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const inventories = await prismaClient.inventory.findMany({
//         where: { userId },
//         include: {
//             products: {
//                 include: {
//                     productType: true
//                 }
//             }
//         }
//     });
//     const stats = {
//         totalInventories: inventories.length,
//         totalProducts: inventories.reduce((acc, inv) => acc + inv.products.length, 0),
//         totalValue: inventories.reduce((acc, inv) => acc + inv.totalValue, 0),
//         statusWise: {
//             INWARDING: inventories.filter(inv => inv.status === 'INWARDING').length,
//             STORE: inventories.filter(inv => inv.status === 'STORE').length,
//             PRODUCTION: inventories.filter(inv => inv.status === 'PRODUCTION').length,
//             COMPLETED: inventories.filter(inv => inv.status === 'COMPLETED').length,
//             REJECTED: inventories.filter(inv => inv.status === 'REJECTED').length
//         },
//         productTypeStats: inventories.reduce((acc: any, inv) => {
//             inv.products.forEach(product => {
//                 const typeName = product.productType.name;
//                 if (!acc[typeName]) {
//                     acc[typeName] = {
//                         count: 0,
//                         totalQuantity: 0,
//                         totalValue: 0
//                     };
//                 }
//                 acc[typeName].count++;
//                 acc[typeName].totalQuantity += product.quantity;
//                 acc[typeName].totalValue += product.price * product.quantity;
//             });
//             return acc;
//         }, {})
//     };
//     res.status(200).json({
//         success: true,
//         stats
//     });
// });
// Reject products
exports.rejectProducts = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { productIds, reason } = req.body;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("User not authenticated", 401));
    }
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
        return next(new errorHandler_1.default("Please provide product IDs", 400));
    }
    // Update products status to REJECTED
    const updatedProducts = yield db_1.prismaClient.product.updateMany({
        where: {
            id: { in: productIds },
            userId
        },
        data: {
            status: client_1.Status.REJECTED
        }
    });
    res.status(200).json({
        success: true,
        message: "Products rejected successfully",
        count: updatedProducts.count
    });
}));
