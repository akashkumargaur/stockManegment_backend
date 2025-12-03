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
exports.updateUserPassword = exports.createUser = exports.getAllUsers = exports.getAllWarehouses = void 0;
const node_crypto_1 = require("node:crypto");
const db_1 = require("../lib/db");
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const client_1 = require("@prisma/client");
// Helper function to generate password hash
const generateHash = (salt, password) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return (0, node_crypto_1.createHmac)("sha512", salt).update(password).digest("hex");
    }
    catch (error) {
        console.error(error);
        return "notfound";
    }
});
const getAllWarehouses = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    console.log(`[API Request] ${req.method} ${req.originalUrl} by User ID: ${(_a = req.user) === null || _a === void 0 ? void 0 : _a.id}`);
    try {
        const warehouses = yield db_1.prismaClient.warehouse.findMany({
            orderBy: {
                name: 'asc',
            },
            // Select specific fields if needed
            // select: { id: true, name: true, location: true /* ... */ }
        });
        res.status(200).json({ success: true, warehouses });
    }
    catch (error) {
        console.error("Error fetching warehouses:", error);
        next(error); // Pass to global error handler
    }
});
exports.getAllWarehouses = getAllWarehouses;
const getAllUsers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    console.log(`[API Request] ${req.method} ${req.originalUrl} by User ID: ${(_a = req.user) === null || _a === void 0 ? void 0 : _a.id}`);
    const { role } = req.query; // Get optional role filter from query string
    try {
        const whereClause = {};
        // Validate and apply role filter if provided
        if (role && typeof role === 'string') {
            // Check if the provided role string is a valid UserRole enum value
            if (Object.values(client_1.UserRole).includes(role)) {
                whereClause.role = role;
            }
            else {
                console.warn(`Invalid role filter received: ${role}`);
                // Optionally return an error or ignore the invalid filter
                // return res.status(400).json({ success: false, message: `Invalid role specified: ${role}` });
            }
        }
        const users = yield db_1.prismaClient.user.findMany({
            where: whereClause,
            orderBy: {
                name: 'asc',
            },
            // Explicitly exclude password and salt
            select: {
                id: true,
                userId: true,
                email: true,
                contactNumber: true,
                profileImage: true,
                name: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                // Include relations if needed, but be mindful of data size
                // warehouse: true, // Only if needed directly in the list
                // Dealer: true,     // Only if needed directly in the list
            }
        });
        // Although select excludes them, double-check or map if needed for complex cases
        // const sanitizedUsers = users.map(sanitizeUser);
        res.status(200).json({ success: true, users }); // Send selected fields directly
    }
    catch (error) {
        console.error("Error fetching users:", error);
        next(error);
    }
});
exports.getAllUsers = getAllUsers;
// export const getAllUsers = async (req: Request, res: Response, next: Function) => {
//     console.log(`[API Request] ${req.method} ${req.originalUrl} by User ID: ${req.user?.id}`);
//     const { role } = req.query; // Get optional role filter from query string
//     try {
//         const whereClause: Prisma.UserWhereInput = {};
//         // Validate and apply role filter if provided
//         if (role && typeof role === 'string') {
//              // Check if the provided role string is a valid UserRole enum value
//              if (Object.values(UserRole).includes(role as UserRole)) {
//                  whereClause.role = role as UserRole;
//              } else {
//                  console.warn(`Invalid role filter received: ${role}`);
//                  // Optionally return an error or ignore the invalid filter
//                  // return res.status(400).json({ success: false, message: `Invalid role specified: ${role}` });
//              }
//         }
//         const users = await prismaClient.user.findMany({
//             where: whereClause,
//             orderBy: {
//                 name: 'asc',
//             },
//             // Explicitly exclude password and salt
//             select: {
//                 id: true,
//                 userId: true,
//                 email: true,
//                 contactNumber: true,
//                 profileImage: true,
//                 name: true,
//                 role: true,
//                 createdAt: true,
//                 updatedAt: true,
//                 // Include relations if needed, but be mindful of data size
//                 // warehouse: true, // Only if needed directly in the list
//                 // Dealer: true,     // Only if needed directly in the list
//             }
//         });
//         // Although select excludes them, double-check or map if needed for complex cases
//         // const sanitizedUsers = users.map(sanitizeUser);
//         res.status(200).json({ success: true, users }); // Send selected fields directly
//     } catch (error) {
//         console.error("Error fetching users:", error);
//         next(error);
//     }
// };
const createUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    console.log(`[API Request] ${req.method} ${req.originalUrl} by User ID: ${(_a = req.user) === null || _a === void 0 ? void 0 : _a.id}`);
    const { userId, name, email, contactNumber, password, role, profileImage } = req.body;
    // Basic Validation
    if (!userId || !name || !password || !role) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Validate Role
    if (!Object.values(client_1.UserRole).includes(role)) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    try {
        // Hash password
        const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const hashedPassword = yield generateHash(salt, password);
        const newUser = yield db_1.prismaClient.user.create({
            data: {
                userId,
                name,
                email: email || null, // Handle optional fields
                contactNumber: contactNumber || null,
                profileImage: profileImage || null,
                password: hashedPassword,
                salt: salt,
                role: role,
                // Note: Warehouse/Dealer relations might need separate assignment logic
                // depending on your application flow (e.g., assign WAREHOUSE_ADMIN to a warehouse later)
            },
        });
        if (role === client_1.UserRole.WAREHOUSE_ADMIN) {
            const warehouse = yield db_1.prismaClient.warehouse.create({
                data: {
                    name,
                    location: "Default Location", // Default or provided location
                    capacity: 1000, // Default capacity or provided value
                    userId: newUser.id // Use user.id instead of userId from request
                }
            });
            res.status(201).json({ success: true, newUser, warehouse });
        }
        res.status(201).json({ success: true, newUser });
    }
    catch (error) {
        // if (error instanceof Prisma.PrismaClientKnownRequestError) {
        //     if (error.code === 'P2002') {
        //         const target = (error.meta?.target as string[])?.join(', ');
        //         console.warn(`Unique constraint violation on creating user: ${target}`);
        //         return res.status(409).json({ // 409 Conflict
        //             success: false,
        //             message: `User creation failed: ${target} already exists.`,
        //             field: target // Optionally indicate which field caused the conflict
        //         });
        //     }
        // }
        console.error("Error creating user:", error);
        next(error); // Pass other errors to the global handler
    }
});
exports.createUser = createUser;
const updateUserPassword = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const targetUserId = req.params.userId; // The ID of the user whose password is to be changed
    const { password } = req.body; // The new password
    const adminUserId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id; // The ID of the admin performing the action
    console.log(`[API Request] ${req.method} ${req.originalUrl} by Admin ID: ${adminUserId}`);
    if (!password) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    if (!targetUserId) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Optional: Prevent admin from accidentally changing their own password via this specific route?
    // if (targetUserId === adminUserId) {
    //     return res.status(400).json({ success: false, message: 'Use profile settings to change your own password.' });
    // }
    try {
        // Generate new salt and hash the new password
        const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const hashedPassword = yield generateHash(salt, password);
        yield db_1.prismaClient.user.update({
            where: {
                id: targetUserId,
            },
            data: {
                password: hashedPassword,
                salt: salt,
                updatedAt: new Date() // Explicitly set updatedAt if needed, though Prisma handles it
            },
        });
        res.status(200).json({ success: true, message: 'Password updated successfully.' });
    }
    catch (error) {
        //  if (error instanceof Prisma.PrismaClientKnownRequestError) {
        //     // Handle case where the user to update doesn't exist
        //      if (error.code === 'P2025') { // "Record to update not found"
        //         console.warn(`Attempted to update password for non-existent user ID: ${targetUserId}`);
        //          return res.status(404).json({
        //              success: false,
        //              message: `User with ID ${targetUserId} not found.`,
        //          });
        //      }
        //  }
        console.error(`Error updating password for user ${targetUserId}:`, error);
        next(error);
    }
});
exports.updateUserPassword = updateUserPassword;
// // Vehicle Type Management
// export const createVehicleType = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { name, model, description, specifications, requiredParts } = req.body;
//     const userId = req.user?.id;
//     if (!userId || !name || !model || !requiredParts) {
//         return next(new ErrorHandler("Missing required fields", 400));
//     }
//     // Verify admin role
//     const user = await prismaClient.user.findUnique({
//         where: { id: userId }
//     });
//     if (!user || user.role !== UserRole.ADMIN) {
//         return next(new ErrorHandler("Unauthorized access", 403));
//     }
//     // Create vehicle type with parts
//     const vehicleType = await prismaClient.$transaction(async (prisma) => {
//         const newVehicleType = await prisma.vehicleType.create({
//             data: {
//                 name,
//                 model,
//                 description,
//                 specifications
//             }
//         });
//         // Add required parts
//         await Promise.all(
//             requiredParts.map((part: any) =>
//                 prisma.vehicleTypePart.create({
//                     data: {
//                         vehicleTypeId: newVehicleType.id,
//                         productTypeId: part.productTypeId,
//                         quantityNeeded: part.quantityNeeded,
//                         assemblyOrder: part.assemblyOrder,
//                         assemblyStage: part.assemblyStage,
//                         isOptional: part.isOptional || false,
//                         instructions: part.instructions
//                     }
//                 })
//             )
//         );
//         return prisma.vehicleType.findUnique({
//             where: { id: newVehicleType.id },
//             include: {
//                 requiredParts: {
//                     include: {
//                         productType: true
//                     }
//                 }
//             }
//         });
//     });
//     res.status(201).json({
//         success: true,
//         message: "Vehicle type created successfully",
//         vehicleType
//     });
// });
// // Product Type Management
// export const createProductType = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { 
//         name, 
//         description, 
//         category, 
//         unit, 
//         minStockLevel, 
//         maxStockLevel, 
//         reorderPoint 
//     } = req.body;
//     const userId = req.user?.id;
//     if (!userId || !name || !category || !unit) {
//         return next(new ErrorHandler("Missing required fields", 400));
//     }
//     const productType = await prismaClient.productType.create({
//         data: {
//             name,
//             description,
//             category,
//             unit,
//             minStockLevel: minStockLevel || 0,
//             maxStockLevel,
//             reorderPoint
//         }
//     });
//     res.status(201).json({
//         success: true,
//         message: "Product type created successfully",
//         productType
//     });
// });
// // User Management
// export const createWarehouseAdmin = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { 
//         email, 
//         name, 
//         contactNumber, 
//         password,
//         warehouseDetails
//     } = req.body;
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const admin = await prismaClient.$transaction(async (prisma) => {
//         // Create warehouse admin user
//         const newAdmin = await prisma.user.create({
//             data: {
//                 email,
//                 name,
//                 contactNumber,
//                 password,
//                 role: UserRole.WAREHOUSE_ADMIN
//             }
//         });
//         // Create warehouse for the admin
//         if (warehouseDetails) {
//             await prisma.warehouse.create({
//                 data: {
//                     ...warehouseDetails,
//                     userId: newAdmin.id
//                 }
//             });
//         }
//         return newAdmin;
//     });
//     res.status(201).json({
//         success: true,
//         message: "Warehouse admin created successfully",
//         admin
//     });
// });
// // System Statistics and Monitoring
// export const getSystemStats = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const [
//         userStats,
//         vehicleStats,
//         inventoryStats,
//         warehouseStats
//     ] = await Promise.all([
//         // User statistics
//         prismaClient.user.groupBy({
//             by: ['role'],
//             _count: true
//         }),
//         // Vehicle statistics
//         prismaClient.vehicle.groupBy({
//             by: ['status'],
//             _count: true
//         }),
//         // Inventory statistics
//         prismaClient.inventory.aggregate({
//             _sum: {
//                 totalValue: true
//             },
//             _count: true
//         }),
//         // Warehouse statistics
//         prismaClient.warehouse.groupBy({
//             by: ['type'],
//             _count: true
//         })
//     ]);
//     const stats = {
//         users: {
//             byRole: userStats.reduce((acc: any, stat) => {
//                 acc[stat.role] = stat._count;
//                 return acc;
//             }, {}),
//             total: userStats.reduce((sum, stat) => sum + stat._count, 0)
//         },
//         vehicles: {
//             byStatus: vehicleStats.reduce((acc: any, stat) => {
//                 acc[stat.status] = stat._count;
//                 return acc;
//             }, {}),
//             total: vehicleStats.reduce((sum, stat) => sum + stat._count, 0)
//         },
//         inventory: {
//             totalValue: inventoryStats._sum.totalValue || 0,
//             totalCount: inventoryStats._count
//         },
//         warehouses: {
//             byType: warehouseStats.reduce((acc: any, stat) => {
//                 acc[stat.type] = stat._count;
//                 return acc;
//             }, {}),
//             total: warehouseStats.reduce((sum, stat) => sum + stat._count, 0)
//         }
//     };
//     res.status(200).json({
//         success: true,
//         stats
//     });
// });
// // Production Management
// export const getProductionOverview = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const [vehicles, inventoryLevels, productionDelays] = await Promise.all([
//         // Vehicle production status
//         prismaClient.vehicle.findMany({
//             where: {
//                 status: {
//                     in: ['IN_PROGRESS', 'AWAITING_PARTS']
//                 }
//             },
//             include: {
//                 vehicleType: true,
//                 assemblyStages: true
//             }
//         }),
//         // Low inventory alerts
//         prismaClient.product.groupBy({
//             by: ['productTypeId'],
//             _sum: {
//                 quantity: true
//             },
//             having: {
//                 quantity: {
//                     _sum: {
//                         lt: 100 // Example threshold
//                     }
//                 }
//             }
//         }),
//         // Production delays
//         prismaClient.vehicleAssemblyStage.findMany({
//             where: {
//                 status: 'IN_PROGRESS',
//                 startTime: {
//                     lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // More than 24 hours
//                 }
//             },
//             include: {
//                 vehicle: {
//                     include: {
//                         vehicleType: true
//                     }
//                 }
//             }
//         })
//     ]);
//     const overview = {
//         production: {
//             activeVehicles: vehicles.length,
//             byVehicleType: vehicles.reduce((acc: any, vehicle) => {
//                 const type = vehicle.vehicleType.name;
//                 if (!acc[type]) acc[type] = 0;
//                 acc[type]++;
//                 return acc;
//             }, {}),
//             averageCompletion: calculateAverageCompletionTime(vehicles)
//         },
//         inventory: {
//             lowStock: inventoryLevels.length,
//             criticalItems: inventoryLevels.map(item => ({
//                 productTypeId: item.productTypeId,
//                 quantity: item._sum.quantity
//             }))
//         },
//         delays: {
//             count: productionDelays.length,
//             stages: productionDelays.map(delay => ({
//                 vehicleType: delay.vehicle.vehicleType.name,
//                 stage: delay.stageName,
//                 duration: Math.floor((Date.now() - delay.startTime!.getTime()) / (1000 * 60 * 60)) // Hours
//             }))
//         }
//     };
//     res.status(200).json({
//         success: true,
//         overview
//     });
// });
// // Quality Control Overview
// export const getQualityControlStats = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     if (!userId) {
//         return next(new ErrorHandler("User not authenticated", 401));
//     }
//     const [consumedParts, failedStages, qualityIssues] = await Promise.all([
//         // Parts quality status
//         prismaClient.consumedPart.groupBy({
//             by: ['qualityStatus'],
//             _count: true
//         }),
//         // Failed assembly stages
//         prismaClient.vehicleAssemblyStage.findMany({
//             where: {
//                 status: 'FAILED'
//             },
//             include: {
//                 vehicle: {
//                     include: {
//                         vehicleType: true
//                     }
//                 }
//             }
//         }),
//         // Quality issues by vehicle type
//         prismaClient.vehicle.findMany({
//             where: {
//                 qualityChecks: {
//                     path: ['status'],
//                     equals: 'FAILED'
//                 }
//             },
//             include: {
//                 vehicleType: true
//             }
//         })
//     ]);
//     const stats = {
//         partsQuality: {
//             byStatus: consumedParts.reduce((acc: any, stat) => {
//                 acc[stat.qualityStatus] = stat._count;
//                 return acc;
//             }, {}),
//             total: consumedParts.reduce((sum, stat) => sum + stat._count, 0)
//         },
//         assemblyFailures: {
//             count: failedStages.length,
//             byStage: failedStages.reduce((acc: any, stage) => {
//                 if (!acc[stage.stageName]) acc[stage.stageName] = 0;
//                 acc[stage.stageName]++;
//                 return acc;
//             }, {})
//         },
//         vehicleQuality: {
//             issueCount: qualityIssues.length,
//             byVehicleType: qualityIssues.reduce((acc: any, vehicle) => {
//                 const type = vehicle.vehicleType.name;
//                 if (!acc[type]) acc[type] = 0;
//                 acc[type]++;
//                 return acc;
//             }, {})
//         }
//     };
//     res.status(200).json({
//         success: true,
//         stats
//     });
// });
// // Helper Functions
// function calculateAverageCompletionTime(vehicles: any[]) {
//     const completedStages = vehicles.flatMap(v => 
//         v.assemblyStages.filter((s: any) => 
//             s.completionTime && s.startTime
//         )
//     );
//     if (completedStages.length === 0) return 0;
//     const totalTime = completedStages.reduce((sum, stage) => 
//         sum + (stage.completionTime.getTime() - stage.startTime.getTime()), 0
//     );
//     return totalTime / completedStages.length / (1000 * 60 * 60); // Convert to hours
// }
