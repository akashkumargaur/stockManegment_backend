import { Request, Response } from 'express';
import { prismaClient } from '../lib/db';
import ErrorHandler from '../lib/errorHandler';
import { catchAsyncError } from "../middleware/catchAsyncError";
// import { VehicleStatus, QualityStatus, UserRole } from '@prisma/client';


export const addVendor = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const userid = req.user?.id; // Assuming user ID is the warehouse ID
    const {
        vendorName,
        vendorCode,
        vendorGST,
        vendorAddress,
        accountNumber,
        bankName,
        ifscCode
    } = req.body ;

    // --- Validation ---
    // 1. Required fields
    if (!vendorName || typeof vendorName !== 'string' || vendorName.trim() === '') {
        return next(new ErrorHandler("Vendor Name is required.", 400));
    }
    if (!vendorCode || typeof vendorCode !== 'string' || vendorCode.trim() === '') {
        return next(new ErrorHandler("Vendor Code is required.", 400));
    }
    // 2. Optional field format validation (add more as needed)
    if (vendorGST && (typeof vendorGST !== 'string' /* || !isValidGSTFormat(vendorGST) */ )) {
         return next(new ErrorHandler("Invalid Vendor GST format.", 400));
    }
    if (ifscCode && (typeof ifscCode !== 'string' /* || !isValidIFSCFormat(ifscCode) */ )) {
         return next(new ErrorHandler("Invalid IFSC Code format.", 400));
    }
    // ... add validation for accountNumber, bankName, address length etc.

    const trimmedVendorCode = vendorCode.trim();
    const trimmedVendorName = vendorName.trim();

    // 3. Check if vendor code already exists (case-insensitive check might be better)
    const existingVendor = await prismaClient.vendor.findUnique({
        // Case-insensitive check is often preferred for codes
        where: { vendorCode: trimmedVendorCode }
        // For truly case-insensitive, you might need Prisma's `mode: 'insensitive'` if your DB supports it:
        // where: { vendorCode: { equals: trimmedVendorCode, mode: 'insensitive' } }
    });

    if (existingVendor) {
        // Customize error message if needed
        return next(new ErrorHandler(`Vendor with code '${trimmedVendorCode}' already exists.`, 409)); // 409 Conflict is appropriate
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId: userid },
        select: { id: true } // Select only the ID to use in creation
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found for the user.", 404));
    }
    // 4. --- Create Vendor ---
    try {
        const vendor = await prismaClient.vendor.create({
            data: {
                warehouseId: warehouse.id, // Assuming you have a way to get the warehouse ID from the request context
                vendorName: trimmedVendorName,
                vendorCode: trimmedVendorCode,
                // Use the correct field names from the request body
                // Prisma handles null assignment correctly for optional fields
                vendorGST: vendorGST || null,
                vendorAddress: vendorAddress || null,
                accountNumber: accountNumber || null,
                bankName: bankName || null,
                ifscCode: ifscCode || null,
                // createdAt/updatedAt are handled by Prisma defaults/updates
            }
        });

        res.status(201).json({ // 201 Created status code
            success: true,
            message: "Vendor created successfully.",
            vendor // Return the created vendor object
        });

    } catch (error: any) {
        // Handle potential database errors during creation
        // (e.g., other unique constraints, data type issues not caught by validation)
        if (error.code === 'P2002') { // Unique constraint failed (maybe name if you added unique index)
             const target = error.meta?.target?.join(', ');
             return next(new ErrorHandler(`Unique constraint violation on field(s): ${target}.`, 409));
        }
        console.error("Create vendor database error:", error);
        return next(new ErrorHandler('Failed to create vendor in database.', 500));
    }
});



// export const addDealer = catchAsyncError(async (req: Request, res: Response, next: Function) => {
//     // Destructure using the interface for better type safety
//     const {
//         dealerName,
//         dealerCode,
//         dealerGST,
//         dendorAddress, // Use the correct field name from request/model
//         accountNumber,
//         bankName,
//         ifscCode
//     } = req.body;

//     // --- Validation ---
//     // 1. Required fields
//     if (!dealerName || typeof dealerName !== 'string' || dealerName.trim() === '') {
//         return next(new ErrorHandler("Dealer Name is required.", 400));
//     }
//     if (!dealerCode || typeof dealerCode !== 'string' || dealerCode.trim() === '') {
//         return next(new ErrorHandler("Dealer Code is required.", 400));
//     }

//     // 2. Optional field format validation (add more specific regex/logic as needed)
//     if (dealerGST && typeof dealerGST !== 'string') {
//         return next(new ErrorHandler("Invalid Dealer GST format (must be string).", 400));
//         // Example GST Regex (adjust for your specific needs):
//         // const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
//         // if (dealerGST && !gstRegex.test(dealerGST)) {
//         //     return next(new ErrorHandler("Invalid Dealer GST format.", 400));
//         // }
//     }
//     if (ifscCode && typeof ifscCode !== 'string') {
//         return next(new ErrorHandler("Invalid IFSC Code format (must be string).", 400));
//         // Example IFSC Regex (basic structure):
//         // const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
//         // if (ifscCode && !ifscRegex.test(ifscCode.toUpperCase())) { // Often case-insensitive
//         //     return next(new ErrorHandler("Invalid IFSC Code format.", 400));
//         // }
//     }
//     if (dendorAddress && typeof dendorAddress !== 'string') {
//          return next(new ErrorHandler("Dealer Address must be a string.", 400));
//     }
//      if (accountNumber && typeof accountNumber !== 'string') {
//          return next(new ErrorHandler("Account Number must be a string.", 400));
//     }
//      if (bankName && typeof bankName !== 'string') {
//          return next(new ErrorHandler("Bank Name must be a string.", 400));
//     }


//     const trimmedDealerCode = dealerCode.trim();
//     const trimmedDealerName = dealerName.trim();

//     // 3. Check if dealer code already exists
//     try {
//         const existingDealer = await prismaClient.dealer.findUnique({
//             where: { dealerCode: trimmedDealerCode }
//             // Consider case-insensitive if needed and supported:
//             // where: { dealerCode: { equals: trimmedDealerCode, mode: 'insensitive' } }
//         });

//         if (existingDealer) {
//             return next(new ErrorHandler(`Dealer with code '${trimmedDealerCode}' already exists.`, 409)); // 409 Conflict
//         }
//     } catch (error) {
//          console.error("Database error checking existing dealer:", error);
//          return next(new ErrorHandler('Error checking for existing dealer.', 500));
//     }


//     // 4. --- Create Dealer ---
//     try {
//         const dealer = await prismaClient.dealer.create({
//             data: {
//                 dealerName: trimmedDealerName,
//                 dealerCode: trimmedDealerCode,
//                 // Assign values, using null if provided value is null/undefined/empty string
//                 dealerGST: dealerGST?.trim() || null,
//                 dendorAddress: dendorAddress?.trim() || null, // Use the correct field name
//                 accountNumber: accountNumber?.trim() || null,
//                 bankName: bankName?.trim() || null,
//                 ifscCode: ifscCode?.trim() || null,
//                 // Prisma's default(autoincrement()) handles 'id'
//                 // Prisma's @default(now())/@updatedAt handles timestamps
//             }
//         });

//         res.status(201).json({ // 201 Created
//             success: true,
//             message: "Dealer created successfully.",
//             dealer // Return the newly created dealer object
//         });

//     } catch (error: any) { // Catch potential Prisma errors during creation
//         if (error.code === 'P2002' && error.meta?.target?.includes('dealerCode')) {
//              // This case should ideally be caught by the findUnique check above,
//              // but this is a fallback for race conditions or other unique constraints.
//              return next(new ErrorHandler(`Dealer with code '${trimmedDealerCode}' already exists (Constraint Violation).`, 409));
//         }
//          if (error.code === 'P2002') { // Handle other potential unique constraints (e.g., maybe dealerGST if you made it unique)
//             const target = error.meta?.target?.join(', ');
//             return next(new ErrorHandler(`A dealer with this ${target} already exists.`, 409));
//         }

//         console.error("Create dealer database error:", error);
//         // Send a generic server error for other unexpected database issues
//         return next(new ErrorHandler('Failed to create dealer in database.', 500));
//     }
// });

export const addProductType = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const userId = req.user?.id; // Assuming user ID is the warehouse ID
    // Explicitly type req.body
    const {
        name,
        productcode,
        description,
        category,
        unit,
        minStockLevel,
        maxStockLevel,
        reorderPoint
    } = req.body ;

    // --- 1. Validation ---
    // Required string fields
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return next(new ErrorHandler("Product Name is required.", 400));
    }
    if (!productcode || typeof productcode !== 'string' || productcode.trim() === '') {
        return next(new ErrorHandler("Product Code is required.", 400));
    }

    // Required Enum fields - Validate against actual Enum values
    // if (!category || !Object.values(Category).includes(category as Category)) {
    //     return next(new ErrorHandler(`Invalid or missing Category: '${category}'. Valid options: ${Object.values(Category).join(', ')}`, 400));
    // }
    // if (!unit || !Object.values(Unit).includes(unit as Unit)) {
    //     return next(new ErrorHandler(`Invalid or missing Unit: '${unit}'. Valid options: ${Object.values(Unit).join(', ')}`, 400));
    // }

    // Optional numeric fields - Validate they are numbers (or null) and non-negative integers
    const validateOptionalNumber = (value: number | null | undefined, fieldName: string): string | null => {
        if (value === null || value === undefined) return null; // Null is valid
        if (typeof value !== 'number' || !Number.isInteger(value) || isNaN(value) || !isFinite(value) || value < 0) {
            return `${fieldName} must be a valid non-negative whole number or null. Received: ${value}`;
        }
        return null; // No error
    };

    let validationError = validateOptionalNumber(minStockLevel, 'Min Stock Level');
    if (validationError) return next(new ErrorHandler(validationError, 400));

    validationError = validateOptionalNumber(maxStockLevel, 'Max Stock Level');
    if (validationError) return next(new ErrorHandler(validationError, 400));

    validationError = validateOptionalNumber(reorderPoint, 'Re-Order Point');
    if (validationError) return next(new ErrorHandler(validationError, 400));

    // Optional: Validate relationships between numeric fields
    if (minStockLevel !== null && maxStockLevel !== null && minStockLevel > maxStockLevel) {
        return next(new ErrorHandler('Max Stock Level cannot be less than Min Stock Level.', 400));
    }
    if (reorderPoint !== null && minStockLevel !== null && reorderPoint < minStockLevel) {
        return next(new ErrorHandler('Re-Order Point cannot be less than Min Stock Level.', 400));
    }
    if (reorderPoint !== null && maxStockLevel !== null && reorderPoint > maxStockLevel) {
        return next(new ErrorHandler('Re-Order Point cannot be greater than Max Stock Level.', 400));
    }


    const trimmedName = name.trim();
    const trimmedCode = productcode.trim();
    const trimmedDescription = description?.trim() || null; // Use null if description is empty/null

    // --- 2. Check for Uniqueness (Product Code is often unique) ---
    const existingProduct = await prismaClient.productType.findUnique({
        where: { productcode: trimmedCode } // Check based on the unique code
    });

    if (existingProduct) {
        // Changed error message to reflect code uniqueness
        return next(new ErrorHandler(`Product type with code '${trimmedCode}' already exists.`, 409)); // 409 Conflict
    }

    const warehouse = await prismaClient.warehouse.findUnique({
        where: { userId: userId },
        select: { id: true } // Select only the ID to use in creation
    });

    if (!warehouse) {
        return next(new ErrorHandler("Warehouse not found for the user.", 404));
    }

    // --- 3. Create Product Type ---
    try {
        const productType = await prismaClient.productType.create({
            data: {
                warehouse: { connect: { id: warehouse?.id } }, // Connect to the warehouse by ID
                // Use
                // warehouseId: warehouse?.id, // Assuming you have a way to get the warehouse ID from the request context
                name: trimmedName,
                productcode: trimmedCode,
                description: trimmedDescription,
                category: category , // Cast validated string to Enum type
                unit: unit ,             // Cast validated string to Enum type
                // Pass validated numbers (or null) directly
                minStockLevel: minStockLevel||1,
                maxStockLevel: maxStockLevel,
                reorderPoint: reorderPoint
                // createdAt/updatedAt are handled by Prisma
            }
        });

        res.status(201).json({ // Use 201 Created status
            success: true,
            message: "Product type created successfully.",
            productType // Return the created object
        });
    } catch (error: any) {
        // Handle potential database errors (e.g., other unique constraints like name?)
         if (error.code === 'P2002') {
             const target = error.meta?.target?.join(', ');
             return next(new ErrorHandler(`Unique constraint violation on field(s): ${target}.`, 409));
         }
        console.error("Create product type database error:", error);
        return next(new ErrorHandler('Failed to create product type in database.', 500));
    }
});





// // Quality Control Controller
// export const performQualityCheck = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { stageId, qualityStatus, issues, comments } = req.body;
//     const userId = req.user?.id;

//     if (!userId || !stageId) {
//         return next(new ErrorHandler("Missing required fields", 400));
//     }

//     const stage = await prismaClient.vehicleAssemblyStage.update({
//         where: { id: stageId },
//         data: {
//             qualityCheck: true,
//             status: qualityStatus === QualityStatus.PASSED ? 'COMPLETED' : 'FAILED',
//             issues,
//             comments
//         },
//         include: {
//             vehicle: true
//         }
//     });

//     if (qualityStatus === QualityStatus.FAILED) {
//         await prismaClient.vehicle.update({
//             where: { id: stage.vehicleId },
//             data: { status: VehicleStatus.ON_HOLD }
//         });
//     }

//     res.status(200).json({
//         success: true,
//         stage
//     });
// });

// export const getQualityMetrics = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { startDate, endDate } = req.query;
//     const userId = req.user?.id;

//     const stages = await prismaClient.vehicleAssemblyStage.findMany({
//         where: {
//             qualityCheck: true,
//             completionTime: {
//                 gte: startDate ? new Date(startDate as string) : undefined,
//                 lte: endDate ? new Date(endDate as string) : undefined
//             }
//         },
//         include: {
//             vehicle: {
//                 include: {
//                     vehicleType: true
//                 }
//             }
//         }
//     });

//     const metrics = {
//         totalChecks: stages.length,
//         passRate: (stages.filter(s => s.status === 'COMPLETED').length / stages.length) * 100,
//         byVehicleType: stages.reduce((acc: any, stage) => {
//             const type = stage.vehicle.vehicleType.name;
//             if (!acc[type]) acc[type] = { total: 0, passed: 0 };
//             acc[type].total++;
//             if (stage.status === 'COMPLETED') acc[type].passed++;
//             return acc;
//         }, {})
//     };

//     res.status(200).json({
//         success: true,
//         metrics
//     });
// });

// // PDI Controller
// export const initiatePDI = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { vehicleId } = req.body;
//     const userId = req.user?.id;

//     if (!userId || !vehicleId) {
//         return next(new ErrorHandler("Missing required fields", 400));
//     }

//     const vehicle = await prismaClient.vehicle.update({
//         where: { id: vehicleId },
//         data: {
//             status: VehicleStatus.PDI_PENDING
//         },
//         include: {
//             vehicleType: true,
//             assemblyStages: true
//         }
//     });

//     res.status(200).json({
//         success: true,
//         vehicle
//     });
// });

// export const completePDI = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { vehicleId, inspectionResults, notes } = req.body;
//     const userId = req.user?.id;

//     const vehicle = await prismaClient.vehicle.update({
//         where: { id: vehicleId },
//         data: {
//             status: VehicleStatus.PDI_COMPLETED,
//             qualityChecks: inspectionResults,
//             notes,
//             assemblyCompleted: new Date()
//         }
//     });

//     res.status(200).json({
//         success: true,
//         vehicle
//     });
// });

// // Vehicle Dispatch Controller
// export const markVehicleComplete = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { vehicleId, dispatchNotes } = req.body;
//     const userId = req.user?.id;

//     const vehicle = await prismaClient.vehicle.update({
//         where: { id: vehicleId },
//         data: {
//             status: VehicleStatus.COMPLETED,
//             notes: dispatchNotes
//         },
//         include: {
//             vehicleType: true,
//             consumedParts: {
//                 include: {
//                     product: true
//                 }
//             }
//         }
//     });

//     res.status(200).json({
//         success: true,
//         vehicle
//     });
// });

// export const getDispatchReport = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { period } = req.query;
//     const userId = req.user?.id;

//     const endDate = new Date();
//     const startDate = new Date();
//     startDate.setDate(startDate.getDate() - (period ? parseInt(period as string) : 30));

//     const vehicles = await prismaClient.vehicle.findMany({
//         where: {
//             status: VehicleStatus.COMPLETED,
//             assemblyCompleted: {
//                 gte: startDate,
//                 lte: endDate
//             }
//         },
//         include: {
//             vehicleType: true
//         }
//     });

//     const report = {
//         totalDispatched: vehicles.length,
//         byVehicleType: vehicles.reduce((acc: any, vehicle) => {
//             const type = vehicle.vehicleType.name;
//             if (!acc[type]) acc[type] = 0;
//             acc[type]++;
//             return acc;
//         }, {}),
//         dispatchTrend: vehicles.reduce((acc: any, vehicle) => {
//             const date = vehicle.assemblyCompleted?.toISOString().split('T')[0];
//             if (date && !acc[date]) acc[date] = 0;
//             if (date) acc[date]++;
//             return acc;
//         }, {})
//     };

//     res.status(200).json({
//         success: true,
//         report
//     });
// });