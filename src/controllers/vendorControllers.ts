import { createHmac, randomBytes } from "node:crypto";
import e, { Request, Response } from 'express';
import { prismaClient } from '../lib/db';
import JWTService from '../lib/JWT';
import ErrorHandler from '../lib/errorHandler';
import { sendToken } from "../lib/sendToken";
import { catchAsyncError } from "../middleware/catchAsyncError";
import { UserRole } from "@prisma/client";
import { Vendor} from "@prisma/client";

export const getVendorById = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const { vendorId } = req.params;
    // ID is INT based on previous schema context
    const id = parseInt(vendorId, 10);

    if (isNaN(id)) {
        return next(new ErrorHandler('Invalid Vendor ID format.', 400));
    }

    const vendor = await prismaClient.vendor.findUnique({
        where: { id: id },
    });

    if (!vendor) {
        return next(new ErrorHandler(`Vendor with ID ${id} not found.`, 404));
    }

    res.status(200).json({ success: true, vendor });
});

/** GET Purchase History for a Vendor */
export const getVendorPurchaseHistory = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);

    if (isNaN(id)) {
        return next(new ErrorHandler('Invalid Vendor ID format.', 400));
    }

    // Find distinct Purchase Orders associated with this vendor
    const purchaseOrders = await prismaClient.productPurchaseOrder.findMany({
        where: { vendorId: id },
        include: {
            productType: { // Include product details for each line item
                select: { id: true, name: true, productcode: true }
            }
        },
        orderBy: { // Order by PO creation date or arrival date
            createdAt: 'desc'
        }
        // You might want pagination here in a real application (using take, skip)
    });

    // Process/Group results if needed (e.g., group by PO ID if multiple lines per PO in one record)
    // The current query returns individual PO *lines*.

    res.status(200).json({ success: true, purchaseHistory: purchaseOrders });
});

export const getSuppliedProductsByVendor = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id)) return next(new ErrorHandler('Invalid Vendor ID.', 400));
    console.log("Fetching supplied products for vendor ID:", id);
    const suppliedProducts = await prismaClient.productSupplier.findMany({
        where: { vendorId: id },
        include: {
            productType: {
                select: { id: true, name: true, productcode: true }
            }
        },
        orderBy: {
            productType: { name: 'asc' }
        }
    });

    res.status(200).json({ success: true, suppliedProducts });
});

// --- Controller to UPDATE the list of products for a vendor ---
// This single endpoint will handle adding and removing by receiving the full new list.
export const updateSuppliedProductsForVendor = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id)) return next(new ErrorHandler('Invalid Vendor ID.', 400));

    // Expect an array of productType IDs from the frontend
    const { productTypeIds } = req.body as { productTypeIds: string[] };
    if (!Array.isArray(productTypeIds)) {
        return next(new ErrorHandler('productTypeIds must be an array.', 400));
    }
    
    // This is a "sync" operation. We'll make the database match the list sent by the client.
    await prismaClient.$transaction(async (tx) => {
        // 1. Delete all existing links for this vendor
        await tx.productSupplier.deleteMany({
            where: { vendorId: id }
        });

        // 2. If the new list is not empty, create all the new links
        if (productTypeIds.length > 0) {
            await tx.productSupplier.createMany({
                data: productTypeIds.map(productTypeId => ({
                    vendorId: id,
                    productTypeId: productTypeId
                }))
            });
        }
    });

    res.status(200).json({ success: true, message: "Vendor's supplied products updated successfully." });
});


/** UPDATE Vendor Details */
export const updateVendor = catchAsyncError(async (req: Request, res: Response, next: Function) => {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);

    if (isNaN(id)) {
        return next(new ErrorHandler('Invalid Vendor ID format.', 400));
    }

    // Explicitly type the expected body fields for update
    const { vendorName, vendorCode, vendorGST, vendorAddress, accountNumber, bankName, ifscCode,email,contactNumber} = req.body as Partial<Vendor>;

    // Basic validation - Ensure at least some data is provided
    if (!vendorName && !vendorCode && !vendorGST && !vendorAddress && !accountNumber && !bankName && !ifscCode && !email && !contactNumber) {
        return next(new ErrorHandler('No update data provided.', 400));
    }

    // Optional: Add more specific validation (e.g., format checks for GST, IFSC)

    try {
        const updatedVendor = await prismaClient.vendor.update({
            where: { id: id },
            data: {
                // Only include fields that are present in the request body
                ...(vendorName && { vendorName }),
                ...(vendorCode && { vendorCode }),
                ...(vendorGST && { vendorGST }),
                ...(vendorAddress && { vendorAddress }),
                ...(accountNumber && { accountNumber }),
                ...(bankName && { bankName }),
                ...(ifscCode && { ifscCode }),
                ...(email && { email }),
                ...(contactNumber && { contactNumber }),
                // updatedAt is handled automatically
            },
        });

        res.status(200).json({ success: true, message: 'Vendor updated successfully.', vendor: updatedVendor });

    } catch (error: any) {
        // Handle potential errors like vendor not found (P2025) or unique constraint violation (P2002)
        if (error.code === 'P2025') {
             return next(new ErrorHandler(`Vendor with ID ${id} not found for update.`, 404));
        }
        if (error.code === 'P2002') {
             const target = error.meta?.target?.join(', ');
             return next(new ErrorHandler(`Unique constraint violation on field(s): ${target}.`, 409));
        }
        console.error("Update vendor error:", error);
        return next(new ErrorHandler('Failed to update vendor.', 500));
    }
});