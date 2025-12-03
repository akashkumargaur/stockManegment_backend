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
exports.updateVendor = exports.updateSuppliedProductsForVendor = exports.getSuppliedProductsByVendor = exports.getVendorPurchaseHistory = exports.getVendorById = void 0;
const db_1 = require("../lib/db");
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const catchAsyncError_1 = require("../middleware/catchAsyncError");
exports.getVendorById = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId } = req.params;
    // ID is INT based on previous schema context
    const id = parseInt(vendorId, 10);
    if (isNaN(id)) {
        return next(new errorHandler_1.default('Invalid Vendor ID format.', 400));
    }
    const vendor = yield db_1.prismaClient.vendor.findUnique({
        where: { id: id },
    });
    if (!vendor) {
        return next(new errorHandler_1.default(`Vendor with ID ${id} not found.`, 404));
    }
    res.status(200).json({ success: true, vendor });
}));
/** GET Purchase History for a Vendor */
exports.getVendorPurchaseHistory = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id)) {
        return next(new errorHandler_1.default('Invalid Vendor ID format.', 400));
    }
    // Find distinct Purchase Orders associated with this vendor
    const purchaseOrders = yield db_1.prismaClient.productPurchaseOrder.findMany({
        where: { vendorId: id },
        include: {
            productType: {
                select: { id: true, name: true, productcode: true }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
        // You might want pagination here in a real application (using take, skip)
    });
    // Process/Group results if needed (e.g., group by PO ID if multiple lines per PO in one record)
    // The current query returns individual PO *lines*.
    res.status(200).json({ success: true, purchaseHistory: purchaseOrders });
}));
exports.getSuppliedProductsByVendor = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id))
        return next(new errorHandler_1.default('Invalid Vendor ID.', 400));
    console.log("Fetching supplied products for vendor ID:", id);
    const suppliedProducts = yield db_1.prismaClient.productSupplier.findMany({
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
}));
// --- Controller to UPDATE the list of products for a vendor ---
// This single endpoint will handle adding and removing by receiving the full new list.
exports.updateSuppliedProductsForVendor = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id))
        return next(new errorHandler_1.default('Invalid Vendor ID.', 400));
    // Expect an array of productType IDs from the frontend
    const { productTypeIds } = req.body;
    if (!Array.isArray(productTypeIds)) {
        return next(new errorHandler_1.default('productTypeIds must be an array.', 400));
    }
    // This is a "sync" operation. We'll make the database match the list sent by the client.
    yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // 1. Delete all existing links for this vendor
        yield tx.productSupplier.deleteMany({
            where: { vendorId: id }
        });
        // 2. If the new list is not empty, create all the new links
        if (productTypeIds.length > 0) {
            yield tx.productSupplier.createMany({
                data: productTypeIds.map(productTypeId => ({
                    vendorId: id,
                    productTypeId: productTypeId
                }))
            });
        }
    }));
    res.status(200).json({ success: true, message: "Vendor's supplied products updated successfully." });
}));
/** UPDATE Vendor Details */
exports.updateVendor = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { vendorId } = req.params;
    const id = parseInt(vendorId, 10);
    if (isNaN(id)) {
        return next(new errorHandler_1.default('Invalid Vendor ID format.', 400));
    }
    // Explicitly type the expected body fields for update
    const { vendorName, vendorCode, vendorGST, vendorAddress, accountNumber, bankName, ifscCode, email, contactNumber } = req.body;
    // Basic validation - Ensure at least some data is provided
    if (!vendorName && !vendorCode && !vendorGST && !vendorAddress && !accountNumber && !bankName && !ifscCode && !email && !contactNumber) {
        return next(new errorHandler_1.default('No update data provided.', 400));
    }
    // Optional: Add more specific validation (e.g., format checks for GST, IFSC)
    try {
        const updatedVendor = yield db_1.prismaClient.vendor.update({
            where: { id: id },
            data: Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (vendorName && { vendorName })), (vendorCode && { vendorCode })), (vendorGST && { vendorGST })), (vendorAddress && { vendorAddress })), (accountNumber && { accountNumber })), (bankName && { bankName })), (ifscCode && { ifscCode })), (email && { email })), (contactNumber && { contactNumber })),
        });
        res.status(200).json({ success: true, message: 'Vendor updated successfully.', vendor: updatedVendor });
    }
    catch (error) {
        // Handle potential errors like vendor not found (P2025) or unique constraint violation (P2002)
        if (error.code === 'P2025') {
            return next(new errorHandler_1.default(`Vendor with ID ${id} not found for update.`, 404));
        }
        if (error.code === 'P2002') {
            const target = (_b = (_a = error.meta) === null || _a === void 0 ? void 0 : _a.target) === null || _b === void 0 ? void 0 : _b.join(', ');
            return next(new errorHandler_1.default(`Unique constraint violation on field(s): ${target}.`, 409));
        }
        console.error("Update vendor error:", error);
        return next(new errorHandler_1.default('Failed to update vendor.', 500));
    }
}));
