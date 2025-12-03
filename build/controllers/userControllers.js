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
exports.getUserById = exports.logout = exports.findSuppliersForProductType = exports.updateProductType = exports.getProductTypeById = exports.getDashboardSummary = exports.updateMultipleVehicleStatus = exports.getVehiclesByStatus = exports.getVehicleDetailsWithParts = exports.getAwaitingPartsVehicles = exports.addPartsToVehicle = exports.checkPartAvailability = exports.assembleVehicle = exports.createHistoricalEntry = exports.updateMultipleProductStatus = exports.createInwardingEntry = exports.getPendingPurchaseOrdersByVendor = exports.updateVehicleTypeParts = exports.getVehicleTypeDetails = exports.getAllVehicleTypes = exports.createVehicleType = exports.createInvoice = exports.createPurchaseOrder = exports.getAllInvoices = exports.getAllPurchaseOrders = exports.getAllProducts = exports.getAllVendors = exports.getUserProfile = exports.loginUser = exports.createWarehouseusers = exports.createWarehouse = exports.createAdmin = exports.createUser = void 0;
const node_crypto_1 = require("node:crypto");
const db_1 = require("../lib/db");
const JWT_1 = __importDefault(require("../lib/JWT"));
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const sendToken_1 = require("../lib/sendToken");
const catchAsyncError_1 = require("../middleware/catchAsyncError");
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
// Create new user
exports.createUser = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, contactNumber, name, password, role, userId } = req.body;
    if (!email || !password || !name || !role || !contactNumber) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Check if user already exists
    const existingUser = yield db_1.prismaClient.user.findFirst({
        where: {
            OR: [
                { userId },
                { contactNumber }
            ]
        }
    });
    if (existingUser) {
        return next(new errorHandler_1.default("User already exists with this email or contact number", 400));
    }
    const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const hashedPassword = yield generateHash(salt, password);
    const user = yield db_1.prismaClient.user.create({
        data: {
            email,
            userId,
            contactNumber,
            name,
            password: hashedPassword,
            salt,
            role: role
        }
    });
    const userWithoutPassword = {
        id: user.id,
        email: user.email,
        contactNumber: user.contactNumber,
        name: user.name,
        role: user.role
    };
    res.status(201).json({
        success: true,
        message: "User created successfully",
        user: userWithoutPassword
    });
}));
// Create new admin or warehouse
exports.createAdmin = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, contactNumber, name, password, role, userId } = req.body;
    if (!email || !password || !name || !role || !contactNumber || !userId) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Check if user already exists
    const existingUser = yield db_1.prismaClient.user.findFirst({
        where: {
            OR: [
                { userId },
                { contactNumber }
            ]
        }
    });
    if (existingUser) {
        return next(new errorHandler_1.default("User already exists with this userId or contact number", 400));
    }
    const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
    const hashedPassword = yield generateHash(salt, password);
    const user = yield db_1.prismaClient.user.create({
        data: {
            email,
            userId,
            contactNumber,
            name,
            password: hashedPassword,
            salt,
            role: role
        }
    });
    const userWithoutPassword = {
        id: user.id,
        email: user.email,
        contactNumber: user.contactNumber,
        name: user.name,
        role: user.role
    };
    res.status(201).json({
        success: true,
        message: "User created successfully",
        user: userWithoutPassword
    });
}));
// Create new admin or warehouse
exports.createWarehouse = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, contactNumber, name, password, userId, location, capacity } = req.body;
    // console.log(req.body)
    if (!email || !password || !name || !contactNumber || !userId || !location || !capacity) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Check if user already exists
    const existingUser = yield db_1.prismaClient.user.findFirst({
        where: {
            OR: [
                { userId },
                { contactNumber }
            ]
        }
    });
    if (existingUser) {
        return next(new errorHandler_1.default("User already exists with this userId or contact number", 400));
    }
    // Use a transaction to ensure both user and warehouse are created or neither is
    const result = yield db_1.prismaClient.$transaction((prisma) => __awaiter(void 0, void 0, void 0, function* () {
        // Create user first
        const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const hashedPassword = yield generateHash(salt, password);
        const user = yield prisma.user.create({
            data: {
                email,
                userId,
                contactNumber,
                name,
                password: hashedPassword,
                salt,
                role: 'WAREHOUSE_ADMIN'
            }
        });
        // Create warehouse with the user's ID
        const warehouse = yield prisma.warehouse.create({
            data: {
                name,
                location,
                capacity,
                userId: user.id // Use user.id instead of userId from request
            }
        });
        return { user, warehouse };
    }));
    const userWithoutPassword = {
        id: result.user.id,
        email: result.user.email,
        contactNumber: result.user.contactNumber,
        name: result.user.name,
        role: result.user.role
    };
    res.status(201).json({
        success: true,
        message: "Warehouse and admin created successfully",
        user: userWithoutPassword,
        warehouse: result.warehouse
    });
}));
// Create new admin or warehouse
exports.createWarehouseusers = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const warehouseuserId = req.user.id;
    if (!warehouseuserId) {
        return next(new errorHandler_1.default("Please login as warehouse", 400));
    }
    const { role, contactNumber, name, password, userId } = req.body;
    // console.log(req.user.id)
    if (!role || !password || !name || !contactNumber || !userId) {
        return next(new errorHandler_1.default("Please provide all required fields", 400));
    }
    // Check if user already exists
    const existingUser = yield db_1.prismaClient.user.findFirst({
        where: {
            OR: [
                { userId },
                { contactNumber }
            ]
        }
    });
    if (existingUser) {
        return next(new errorHandler_1.default("User already exists with this userId or contact number", 400));
    }
    // Get Warehouse id
    const Adminwarehouse = yield db_1.prismaClient.warehouse.findUnique({
        where: {
            userId: warehouseuserId
        }
    });
    if (!Adminwarehouse) {
        return next(new errorHandler_1.default("No warehouse with this user ", 404));
    }
    // Use a transaction to ensure both user and warehouse are created or neither is
    const result = yield db_1.prismaClient.$transaction((prisma) => __awaiter(void 0, void 0, void 0, function* () {
        // Create user first
        const salt = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const hashedPassword = yield generateHash(salt, password);
        const user = yield prisma.user.create({
            data: {
                userId,
                contactNumber,
                name,
                password: hashedPassword,
                salt,
                role: role
            }
        });
        // Create warehouse with the user's ID
        const warehouse = yield prisma.warehouseAssignment.create({
            data: {
                warehouseId: Adminwarehouse === null || Adminwarehouse === void 0 ? void 0 : Adminwarehouse.id,
                role: role,
                userId: user === null || user === void 0 ? void 0 : user.id // Use user.id instead of userId from request
            }
        });
        return { user, warehouse };
    }));
    const userWithoutPassword = {
        id: result.user.id,
        email: result.user.email,
        contactNumber: result.user.contactNumber,
        name: result.user.name,
        role: result.user.role
    };
    res.status(201).json({
        success: true,
        message: "Warehouse user created successfully",
        user: userWithoutPassword,
        warehouse: result.warehouse
    });
}));
// User login
exports.loginUser = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId, password } = req.body;
    if (!userId || !password) {
        return next(new errorHandler_1.default("Please provide UserId and password", 400));
    }
    const user = yield db_1.prismaClient.user.findUnique({
        where: { userId },
        select: {
            id: true,
            userId: true,
            contactNumber: true,
            email: true,
            salt: true,
            role: true,
            password: true,
            profileImage: true,
            warehouse: {
                select: {
                    id: true,
                    name: true,
                    location: true,
                    capacity: true,
                    inventories: true,
                }
            }
        }
    });
    if (!user) {
        return next(new errorHandler_1.default("Invalid email or password", 401));
    }
    const hashedPassword = yield generateHash(user.salt, password);
    if (hashedPassword !== user.password) {
        return next(new errorHandler_1.default("Invalid email or password", 401));
    }
    // Generate JWT token
    const token = JWT_1.default.generateTokenForUser(user, user.id);
    // const token = JWTService.generateToken({ userId: user.id, role: user.role });
    const vendors = yield db_1.prismaClient.vendor.findMany({
        select: {
            id: true,
            vendorName: true,
            vendorCode: true,
        }
    });
    const products = yield db_1.prismaClient.productType.findMany({
        select: {
            id: true,
            name: true,
            productcode: true
        }
    });
    console.log("User logged in:", user);
    // sendToken(user, 200, res, token);
    return (0, sendToken_1.sendToken)(res, token, user, "login successfully", vendors, products, 200);
}));
// Get user profile
exports.getUserProfile = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Please login to access this resource", 401));
    }
    const user = yield db_1.prismaClient.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            userId: true,
            contactNumber: true,
            name: true,
            role: true,
            profileImage: true,
            createdAt: true,
            updatedAt: true,
            warehouse: true
        },
    });
    if (!user) {
        return next(new errorHandler_1.default("User not found", 404));
    }
    const vendors = yield db_1.prismaClient.vendor.findMany({
        select: {
            id: true,
            vendorName: true,
            vendorCode: true,
        }
    });
    const products = yield db_1.prismaClient.productType.findMany({
        select: {
            id: true,
            name: true,
            productcode: true
        }
    });
    console.log("User profile fetched:", user);
    res.status(200).json({
        success: true,
        user,
        vendors,
        products
    });
}));
exports.getAllVendors = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // const userId = req.user?.id;
    // if (!userId) {
    //     return next(new ErrorHandler("Please login to access this resource", 401));
    // }
    const vendors = yield db_1.prismaClient.vendor.findMany({
        select: {
            id: true,
            vendorName: true,
            vendorCode: true,
            vendorAddress: true,
            // vendorEmail: true,
        }
    });
    // if (!user) {
    //     return next(new ErrorHandler("User not found", 404));
    // }
    // const vendors = await prismaClient.vendor.findMany({
    //     select: {
    //         id: true,
    //         vendorName: true,
    //         vendorCode: true,
    //     }
    // });
    // const products = await prismaClient.productType.findMany({
    //     select: {
    //         id: true,
    //         name: true,
    //         productcode:true
    //     }
    // });
    res.status(200).json({
        success: true,
        vendors,
    });
}));
exports.getAllProducts = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Please login to access this resource", 401));
    }
    const products = yield db_1.prismaClient.productType.findMany({});
    res.status(200).json({
        success: true,
        products
    });
}));
exports.getAllPurchaseOrders = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // 1. Get the warehouseId from the authenticated user
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    const warehouse = yield db_1.prismaClient.warehouse.findFirst({
        where: {
            userId: userId,
        }
    });
    if (!warehouse) {
        return next(new errorHandler_1.default("Authorization error: Warehouse information is missing. Please log in again.", 401));
    }
    // 2. Fetch all purchase order items from the database
    try {
        const purchaseOrders = yield db_1.prismaClient.productPurchaseOrder.findMany({
            // 3. Filter records to only include those for the user's warehouse
            where: {
                warehouseId: warehouse.id,
            },
            // 4. Include related data needed for the frontend display
            include: {
                vendor: {
                    select: {
                        vendorName: true,
                    },
                },
                productType: {
                    select: {
                        name: true,
                        productcode: true,
                    },
                },
            },
            // 5. Order the results, newest first
            orderBy: {
                createdAt: 'desc',
            },
        });
        // 6. Send the successful response
        res.status(200).json({
            success: true,
            purchaseOrders,
        });
    }
    catch (error) {
        console.error("Error fetching purchase orders:", error);
        return next(new errorHandler_1.default("Could not retrieve purchase orders.", 500));
    }
}));
exports.getAllInvoices = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // 1. Get the warehouseId from the authenticated user
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    const warehouse = yield db_1.prismaClient.warehouse.findFirst({
        where: {
            userId: userId,
        }
    });
    if (!warehouse) {
        return next(new errorHandler_1.default("Authorization error: Warehouse information is missing. Please log in again.", 401));
    }
    // 2. Fetch all invoices from the database
    try {
        const invoices = yield db_1.prismaClient.invoice.findMany({
            // 3. This is a more complex filter. We find invoices where at least one (`some`)
            // of its items is linked to a purchase order from the user's warehouse.
            where: {
                items: {
                    some: {
                        purchaseOrder: {
                            warehouseId: warehouse.id,
                        },
                    },
                },
            },
            // 4. Include related data needed for the frontend display
            include: {
                vendor: {
                    select: {
                        vendorName: true,
                    },
                },
            },
            // 5. Order the results, most recent issue date first
            orderBy: {
                issueDate: 'desc',
            },
        });
        // 6. Send the successful response
        res.status(200).json({
            success: true,
            invoices,
        });
    }
    catch (error) {
        console.error("Error fetching invoices:", error);
        return next(new errorHandler_1.default("Could not retrieve invoices.", 500));
    }
}));
exports.createPurchaseOrder = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    // let warehouseId = req.user?.warehouseId; // Assuming warehouseId is part of the user object
    if (!userId) {
        // This check might be redundant if your auth middleware already handles it
        return next(new errorHandler_1.default("Please login to access this resource", 401));
    }
    const warehouse = yield db_1.prismaClient.warehouseAssignment.findFirst({
        where: {
            userId: userId
        }
    });
    console.log("User ID:", userId);
    // console.log("Warehouse:", warehouse);
    if (!warehouse) {
        return next(new errorHandler_1.default("No warehouse assigned to this user", 404));
    }
    // 2. Extract Data from Request Body
    const { vendorId, expectedArrivalDate, items } = req.body;
    // 3. Backend Validation
    if (!vendorId) {
        return next(new errorHandler_1.default('Please provide a vendor ID.', 400));
    }
    if (!expectedArrivalDate) {
        return next(new errorHandler_1.default('Please provide an expected arrival date.', 400));
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new errorHandler_1.default('Please add at least one product item to the order.', 400));
    }
    // Validate item structure
    for (const item of items) {
        if (!item.productTypeId || typeof item.productTypeId !== 'string') {
            return next(new errorHandler_1.default('Each item must have a valid productTypeId (string).', 400));
        }
        if (item.quantity == null || typeof item.quantity !== 'number' || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
            return next(new errorHandler_1.default(`Item for product ${item.productTypeId} must have a positive integer quantity.`, 400));
        }
    }
    // Convert and validate data types
    const parsedVendorId = parseInt(vendorId, 10);
    if (isNaN(parsedVendorId)) {
        return next(new errorHandler_1.default('Invalid Vendor ID format. Must be an integer.', 400));
    }
    let arrivalDate;
    try {
        arrivalDate = new Date(expectedArrivalDate);
        if (isNaN(arrivalDate.getTime())) { // Check if the date is valid
            throw new Error('Invalid date');
        }
    }
    catch (error) {
        return next(new errorHandler_1.default('Invalid Expected Arrival Date format.', 400));
    }
    // 4. Check for Existence of Related Entities (Vendor, ProductTypes)
    try {
        // Check if Vendor exists
        const vendorExists = yield db_1.prismaClient.vendor.findUnique({
            where: { id: parsedVendorId },
        });
        if (!vendorExists) {
            return next(new errorHandler_1.default(`Vendor with ID ${parsedVendorId} not found.`, 404));
        }
        // Check if all ProductTypes exist
        const productTypeIds = items.map(item => item.productTypeId);
        const existingProductTypes = yield db_1.prismaClient.productType.findMany({
            where: {
                id: { in: productTypeIds },
            },
            select: { id: true }, // Only select ID for efficiency
        });
        if (existingProductTypes.length !== productTypeIds.length) {
            const foundIds = new Set(existingProductTypes.map(pt => pt.id));
            const missingIds = productTypeIds.filter(id => !foundIds.has(id));
            return next(new errorHandler_1.default(`Product types not found: ${missingIds.join(', ')}`, 404));
        }
    }
    catch (error) {
        // Handle potential Prisma errors during checks
        console.error("Error checking related entities:", error);
        return next(new errorHandler_1.default('Error validating order data.', 500));
    }
    try {
        const createdPurchaseOrders = yield db_1.prismaClient.$transaction(items.map(item => {
            // --- NEW ---: Calculate total value on the backend
            const baseValue = item.price * item.quantity;
            const gstAmount = baseValue * (item.gst / 100);
            const cgstAmount = baseValue * (item.cgst / 100);
            const totalValue = baseValue + gstAmount + cgstAmount;
            return db_1.prismaClient.productPurchaseOrder.create({
                data: {
                    warehouseId: warehouse === null || warehouse === void 0 ? void 0 : warehouse.id, // Use the warehouse ID from the user context
                    vendorId: parsedVendorId,
                    ArrivalDate: arrivalDate,
                    productId: item.productTypeId,
                    quantity: item.quantity,
                    // --- MODIFIED ---: Add the new financial data
                    price: item.price,
                    gst: item.gst,
                    cgst: item.cgst,
                    totalValue: totalValue, // Store the calculated total
                    // status defaults to PENDING
                },
            });
        }));
        ;
        // 6. Send Success Response
        res.status(201).json({
            success: true,
            message: 'Purchase Order created successfully!',
            purchaseOrders: createdPurchaseOrders, // Send back the created records
        });
    }
    catch (error) {
        // Handle potential Prisma errors during transaction
        console.error("Error creating purchase order:", error);
        // Prisma transaction errors might have specific codes, you could check error.code
        return next(new errorHandler_1.default('Failed to create purchase order.', 500));
    }
}));
exports.createInvoice = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId, invoiceNumber, issueDate, dueDate, purchaseOrderIds } = req.body;
    // 1. Validation
    if (!vendorId || !invoiceNumber || !issueDate || !dueDate || !purchaseOrderIds || purchaseOrderIds.length === 0) {
        return next(new errorHandler_1.default("Missing required fields.", 400));
    }
    // 2. Fetch the corresponding PO items from the DB
    const poItems = yield db_1.prismaClient.productPurchaseOrder.findMany({
        where: {
            id: { in: purchaseOrderIds },
            vendorId: vendorId, // Ensure they all belong to the same vendor
            invoiceItem: null, // IMPORTANT: Only fetch uninvoiced items
        }
    });
    if (poItems.length !== purchaseOrderIds.length) {
        return next(new errorHandler_1.default("Some PO items were not found, belong to another vendor, or have already been invoiced.", 404));
    }
    // 3. Calculate total and prepare invoice items
    const totalAmount = poItems.reduce((sum, item) => sum + (item.totalValue || 0), 0);
    const invoiceItemsToCreate = poItems.map(item => ({
        productPurchaseOrderId: item.id,
        description: `PO Item for Product ID ${item.productId}`, // You can get product name with a join
        quantity: item.quantity,
        unitPrice: item.price || 0,
        totalPrice: item.totalValue || 0,
    }));
    // 4. Create Invoice and InvoiceItems in a transaction
    try {
        const newInvoice = yield db_1.prismaClient.invoice.create({
            data: {
                vendorId: vendorId,
                invoiceNumber: invoiceNumber,
                issueDate: new Date(issueDate),
                dueDate: new Date(dueDate),
                totalAmount: totalAmount,
                items: {
                    create: invoiceItemsToCreate,
                },
            },
            include: {
                items: true, // Return the created items in the response
            }
        });
        res.status(201).json({
            success: true,
            message: "Invoice created successfully!",
            invoice: newInvoice,
        });
    }
    catch (error) {
        console.error("Error creating invoice:", error);
        // Handle potential unique constraint errors on invoiceNumber, etc.
        return next(new errorHandler_1.default("Failed to create invoice.", 500));
    }
}));
exports.createVehicleType = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    // 1. Authentication Check (Optional but recommended)
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        // Depending on your auth setup, this might be redundant
        return next(new errorHandler_1.default("Please login to access this resource", 401));
    }
    const warehouse = yield db_1.prismaClient.warehouseAssignment.findFirst({
        where: {
            userId: userId
        }
    });
    if (!warehouse) {
        return next(new errorHandler_1.default('warehouse noot found', 400));
    }
    // 2. Extract Data from Request Body
    const { modelName, selectedType, items, description } = req.body;
    // 3. Backend Validation
    if (!modelName || typeof modelName !== 'string' || !modelName.trim()) {
        return next(new errorHandler_1.default('Please provide a valid Model Name.', 400));
    }
    const trimmedModelName = modelName.trim();
    if (!selectedType || (selectedType !== '2wheeler' && selectedType !== '3wheeler')) {
        return next(new errorHandler_1.default('Please select a valid Vehicle Type (2wheeler or 3wheeler).', 400));
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new errorHandler_1.default('Please add at least one required part.', 400));
    }
    // Validate item structure and data types
    const productTypeIds = [];
    for (const item of items) {
        if (!item.id || typeof item.id !== 'string') {
            return next(new errorHandler_1.default('Each item must have a valid product ID (string).', 400));
        }
        if (item.quantity == null || typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity <= 0) {
            return next(new errorHandler_1.default(`Item ID ${item.id} must have a positive integer quantity.`, 400));
        }
        productTypeIds.push(item.id);
    }
    // 4. Prepare Data & Check for Existing Name
    // Construct a unique name (e.g., "2wheeler - Activa")
    // Normalize type name for consistency
    const typeNamePrefix = selectedType === '2wheeler' ? '2 Wheeler' : '3 Wheeler';
    const uniqueVehicleTypeName = `${typeNamePrefix} - ${trimmedModelName}`;
    try {
        const existingVehicleType = yield db_1.prismaClient.vehicleType.findUnique({
            where: { name: uniqueVehicleTypeName },
            select: { id: true } // Only need to know if it exists
        });
        if (existingVehicleType) {
            return next(new errorHandler_1.default(`A Vehicle Type with the name "${uniqueVehicleTypeName}" already exists.`, 409)); // 409 Conflict
        }
        // 5. Check if all ProductTypes exist
        const existingProductTypes = yield db_1.prismaClient.productType.findMany({
            where: {
                id: { in: productTypeIds },
            },
            select: { id: true },
        });
        if (existingProductTypes.length !== productTypeIds.length) {
            // Find which IDs are missing
            const foundIds = new Set(existingProductTypes.map(pt => pt.id));
            const missingIds = productTypeIds.filter(id => !foundIds.has(id));
            return next(new errorHandler_1.default(`The following Product Type IDs were not found: ${missingIds.join(', ')}`, 404)); // 404 Not Found
        }
        // 6. Create VehicleType and associated VehicleTypeParts (Atomic Transaction)
        const newVehicleType = yield db_1.prismaClient.vehicleType.create({
            data: {
                warehouseId: warehouse === null || warehouse === void 0 ? void 0 : warehouse.id, // Assuming the vehicle type is linked to the warehouse of the user
                name: uniqueVehicleTypeName, // The derived unique name
                model: trimmedModelName, // The model name entered by the user
                description: description || null, // Use provided description or null
                // Use nested 'create' to add parts simultaneously
                requiredParts: {
                    create: items.map(item => ({
                        productTypeId: item.id, // Link to the ProductType
                        quantityNeeded: item.quantity, // Set the quantity
                        // Other VehicleTypePart fields (assemblyOrder, isOptional, etc.)
                        // will use defaults or be null if not provided
                    })),
                },
                // specifications: null, // Default or add later if needed
            },
            // Optionally include the created parts in the response
            include: {
                requiredParts: {
                    include: {
                        productType: {
                            select: { id: true, name: true }
                        }
                    }
                }
            }
        });
        // 7. Send Success Response
        res.status(201).json({
            success: true,
            message: 'Vehicle Type created successfully!',
            vehicleType: newVehicleType,
        });
    }
    catch (error) {
        console.error("Error creating Vehicle Type:", error);
        // Handle potential Prisma-specific errors (e.g., constraint violations not caught above)
        if (error.code === 'P2002' && ((_c = (_b = error.meta) === null || _b === void 0 ? void 0 : _b.target) === null || _c === void 0 ? void 0 : _c.includes('name'))) {
            // Should be caught by the check above, but as a fallback
            return next(new errorHandler_1.default(`A Vehicle Type with the name "${uniqueVehicleTypeName}" already exists.`, 409));
        }
        if (error.code === 'P2003') { // Foreign key constraint failed
            // Should be caught by the productType check, but as fallback
            return next(new errorHandler_1.default('Invalid Product Type ID provided.', 400));
        }
        return next(new errorHandler_1.default('Failed to create Vehicle Type.', 500));
    }
}));
exports.getAllVehicleTypes = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const vehicleTypes = yield db_1.prismaClient.vehicleType.findMany({
        select: {
            id: true,
            name: true, // e.g., "2 Wheeler - Activa"
            model: true, // e.g., "Activa"
            _count: {
                select: { requiredParts: true }
            },
            requiredParts: {
                select: {
                    id: true, // VehicleTypePart ID
                    productTypeId: true, // Product Type ID
                    quantityNeeded: true, // Quantity needed for this part
                    productType: {
                        select: { id: true, name: true } // Select only necessary fields
                    }
                },
                orderBy: {
                    productType: { name: 'asc' } // Optional: order parts by product name
                }
            },
        },
        orderBy: {
            name: 'asc' // Optional: order alphabetically
        }
    });
    // Map the result to a slightly friendlier format if needed
    const formattedVehicleTypes = vehicleTypes.map(vt => ({
        id: vt.id,
        name: vt.name,
        model: vt.model,
        partsCount: vt._count.requiredParts,
        requiredParts: vt.requiredParts.map(part => ({
            id: part.id, // VehicleTypePart ID
            productTypeId: part.productTypeId, // Product Type ID
            quantityNeeded: part.quantityNeeded, // Quantity needed for this part
            productType: {
                id: part.productType.id, // Product Type ID
                name: part.productType.name // Product Type Name
            }
        }))
    }));
    res.status(200).json({
        success: true,
        count: formattedVehicleTypes.length,
        vehicleTypes: formattedVehicleTypes,
    });
}));
exports.getVehicleTypeDetails = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vehicleTypeId } = req.params;
    if (!vehicleTypeId) {
        return next(new errorHandler_1.default('Vehicle Type ID is required.', 400));
    }
    const vehicleType = yield db_1.prismaClient.vehicleType.findUnique({
        where: { id: vehicleTypeId },
        include: {
            requiredParts: {
                include: {
                    productType: {
                        select: { id: true, name: true, productcode: true } // Select needed product fields
                    }
                },
                orderBy: {
                    // Optional: order parts consistently, e.g., by product name
                    productType: { name: 'asc' }
                }
            }
        }
    });
    if (!vehicleType) {
        return next(new errorHandler_1.default(`Vehicle Type with ID ${vehicleTypeId} not found.`, 404));
    }
    // Format the response slightly for the frontend state
    const formattedResponse = {
        id: vehicleType.id,
        name: vehicleType.name,
        model: vehicleType.model,
        description: vehicleType.description,
        // Map parts to the { id, name, quantity } structure used in frontend state
        items: vehicleType.requiredParts.map(part => ({
            id: part.productTypeId, // Use productTypeId as 'id' for consistency with create form state
            name: part.productType.name, // Get product name from included relation
            productCode: part.productType.productcode, // Include product code if needed
            quantity: part.quantityNeeded, // Map quantityNeeded to 'quantity'
            // Include the actual VehicleTypePart ID if needed for specific updates later
            _vehicleTypePartId: part.id
        }))
    };
    res.status(200).json({
        success: true,
        vehicleType: formattedResponse,
    });
}));
// --- Controller 3: Update Vehicle Type Parts ---
exports.updateVehicleTypeParts = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vehicleTypeId } = req.params;
    const { items } = req.body;
    // 1. Basic Validation
    if (!vehicleTypeId) {
        return next(new errorHandler_1.default('Vehicle Type ID is required.', 400));
    }
    if (!items || !Array.isArray(items)) { // Allow empty array to remove all parts
        return next(new errorHandler_1.default('Required parts list (items array) is missing or invalid.', 400));
    }
    // Validate item structure and data types in the new list
    const productTypeIds = [];
    const invalidItems = items.filter(item => {
        if (!item.productTypeId || typeof item.productTypeId !== 'string')
            return true;
        if (item.quantityNeeded == null || typeof item.quantityNeeded !== 'number' || !Number.isInteger(item.quantityNeeded) || item.quantityNeeded <= 0)
            return true;
        productTypeIds.push(item.productTypeId);
        return false;
    });
    if (invalidItems.length > 0) {
        return next(new errorHandler_1.default(`Invalid item data found. Each item needs a valid productTypeId (string) and a positive integer quantityNeeded.`, 400));
    }
    // Use a transaction for atomicity: delete old parts, check dependencies, create new parts
    try {
        const updatedVehicleType = yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // a. Check if VehicleType exists
            const vehicleTypeExists = yield tx.vehicleType.findUnique({
                where: { id: vehicleTypeId },
                select: { id: true }
            });
            if (!vehicleTypeExists) {
                throw new errorHandler_1.default(`Vehicle Type with ID ${vehicleTypeId} not found.`, 404); // Throw to abort transaction
            }
            // b. Check if all NEW ProductTypes exist (only if items are provided)
            if (productTypeIds.length > 0) {
                const existingProductTypes = yield tx.productType.findMany({
                    where: { id: { in: productTypeIds } },
                    select: { id: true },
                });
                if (existingProductTypes.length !== productTypeIds.length) {
                    const foundIds = new Set(existingProductTypes.map(pt => pt.id));
                    const missingIds = productTypeIds.filter(id => !foundIds.has(id));
                    throw new errorHandler_1.default(`The following Product Type IDs were not found: ${missingIds.join(', ')}`, 404); // Throw to abort
                }
            }
            // c. Delete *all* existing parts for this vehicle type
            yield tx.vehicleTypePart.deleteMany({
                where: { vehicleTypeId: vehicleTypeId }
            });
            // d. Create the new parts (if any provided)
            if (items.length > 0) {
                yield tx.vehicleTypePart.createMany({
                    data: items.map(item => ({
                        vehicleTypeId: vehicleTypeId,
                        productTypeId: item.productTypeId,
                        quantityNeeded: item.quantityNeeded,
                        // Set defaults or null for other VehicleTypePart fields
                    }))
                });
            }
            // e. Fetch the updated vehicle type with its new parts for the response
            //    (Run this *after* createMany within the transaction to get the latest state)
            const result = yield tx.vehicleType.findUnique({
                where: { id: vehicleTypeId },
                include: {
                    requiredParts: {
                        include: {
                            productType: {
                                select: { id: true, name: true, productcode: true }
                            }
                        },
                        orderBy: { productType: { name: 'asc' } }
                    }
                }
            });
            if (!result)
                throw new Error("Failed to retrieve updated vehicle type."); // Should not happen
            return result; // Return the final result from the transaction block
        })); // End transaction
        // Format the response like getVehicleTypeDetails
        const formattedResponse = {
            id: updatedVehicleType.id,
            name: updatedVehicleType.name,
            model: updatedVehicleType.model,
            description: updatedVehicleType.description,
            items: updatedVehicleType.requiredParts.map(part => ({
                id: part.productTypeId,
                name: part.productType.name,
                productCode: part.productType.productcode,
                quantity: part.quantityNeeded,
                _vehicleTypePartId: part.id
            }))
        };
        res.status(200).json({
            success: true,
            message: 'Vehicle Type parts updated successfully!',
            vehicleType: formattedResponse,
        });
    }
    catch (error) {
        // Catch errors thrown from within the transaction
        if (error instanceof errorHandler_1.default) {
            return next(error);
        }
        console.error("Error updating vehicle type parts:", error);
        // Handle potential Prisma transaction errors or other issues
        return next(new errorHandler_1.default('Failed to update vehicle type parts.', 500));
    }
}));
// export const getPendingPurchaseOrdersByVendor = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const { vendorId } = req.params;
//     if (!vendorId) {
//         return next(new ErrorHandler('Vendor ID is required.', 400));
//     }
//     const parsedVendorId = parseInt(vendorId, 10);
//     if (isNaN(parsedVendorId)) {
//         return next(new ErrorHandler('Invalid Vendor ID format. Must be an integer.', 400));
//     }
//     // Optional: Check if vendor actually exists
//     const vendorExists = await prismaClient.vendor.findUnique({
//         where: { id: parsedVendorId },
//         select: { id: true },
//     });
//     if (!vendorExists) {
//         return next(new ErrorHandler(`Vendor with ID ${parsedVendorId} not found.`, 404));
//     }
//     // Find pending purchase orders for this vendor
//     const pendingOrders = await prismaClient.productPurchaseOrder.findMany({
//         where: {
//             vendorId: parsedVendorId,
//             status: PurchaseOrderStatus.PENDING, // Filter by PENDING status
//         },
//         include: {
//             productType: { // Include product details
//                 select: {
//                     id: true,
//                     name: true,
//                     productcode: true,
//                 }
//             }
//         },
//         orderBy: {
//             // Optional: Order results consistently
//             productType: { name: 'asc' }
//         }
//     });
//     // Format the response for the frontend
//     const pendingItems = pendingOrders.map(order => ({
//         poId: order.id, // Include PO ID if needed later (e.g., to update status on save)
//         productId: order.productType.id,
//         productName: order.productType.name,
//         productCode: order.productType.productcode,
//         poprice: order.price, // Price from the PO
//         cgst: order.cgst,
//         gst: order.gst,
//         expectedQuantity: order.quantity, // Quantity from the PO
//         // Add other fields from PO if needed, e.g., order.price
//     }));
//     res.status(200).json({
//         success: true,
//         pendingItems: pendingItems, // Send back the formatted items
//     });
// });
// --- Controller to Create Inwarding Entry (Product Records) ---
// src/controllers/orderController.ts (or wherever you placed it)
exports.getPendingPurchaseOrdersByVendor = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vendorId } = req.params;
    const parsedVendorId = parseInt(vendorId, 10);
    if (!vendorId) {
        return next(new errorHandler_1.default('Vendor ID is required.', 400));
    }
    if (isNaN(parsedVendorId)) {
        return next(new errorHandler_1.default('Invalid Vendor ID format. Must be an integer.', 400));
    }
    // Optional: Check if vendor actually exists
    const vendorExists = yield db_1.prismaClient.vendor.findUnique({
        where: { id: parsedVendorId },
        select: { id: true },
    });
    if (!vendorExists) {
        return next(new errorHandler_1.default(`Vendor with ID ${parsedVendorId} not found.`, 404));
    }
    // ... (Your existing validation for vendorId remains the same)
    const pendingOrders = yield db_1.prismaClient.productPurchaseOrder.findMany({
        where: {
            vendorId: parsedVendorId,
            status: client_1.PurchaseOrderStatus.PENDING,
        },
        include: {
            productType: {
                select: { id: true, name: true, productcode: true }
            }
        },
        orderBy: {
            ArrivalDate: 'desc' // Order by arrival date
        }
    });
    // --- NEW: Group items by a unique PO identifier ---
    // We'll create a composite key: `YYYY-MM-DD` of ArrivalDate + `HH:MM:SS` of CreatedAt
    // This makes it highly likely that items from the same submission are grouped together.
    const groupedPOs = new Map();
    pendingOrders.forEach(order => {
        // Create a more robust key. Example: "2024-08-15"
        const poKey = order.ArrivalDate.toISOString().split('T')[0];
        const poItem = {
            poId: order.id,
            productId: order.productType.id,
            productName: order.productType.name,
            productCode: order.productType.productcode,
            expectedQuantity: order.quantity,
            price: order.price,
            gst: order.gst,
            cgst: order.cgst,
        };
        if (groupedPOs.has(poKey)) {
            groupedPOs.get(poKey).items.push(poItem);
        }
        else {
            groupedPOs.set(poKey, {
                // We'll use the ArrivalDate as the main identifier for the PO group
                poIdentifier: `PO for ${poKey}`,
                arrivalDate: order.ArrivalDate,
                items: [poItem],
            });
        }
    });
    const pendingPurchaseOrders = Array.from(groupedPOs.values());
    res.status(200).json({
        success: true,
        // Send back the grouped purchase orders
        pendingPurchaseOrders,
    });
}));
exports.createInwardingEntry = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Please login to access this resource.", 401));
    }
    const warehouse = yield db_1.prismaClient.warehouse.findFirst({
        where: { userId: userId },
        select: { id: true }
    });
    if (!warehouse) {
        return next(new errorHandler_1.default("Authorization error: Warehouse information is missing. Please log in again.", 401));
    }
    const { items, billNumber, billDate, lotNumber } = req.body;
    // 1. Basic Payload Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
        return next(new errorHandler_1.default('Please provide at least one product item.', 400));
    }
    if (!billNumber || !billDate || !lotNumber) {
        return next(new errorHandler_1.default('Bill Number, Bill Date, and Lot Number are required.', 400));
    }
    // --- Refined Step 2: Validation and Data Preparation for *Individual* Products ---
    const individualProductCreateData = []; // Array for Prisma createMany, holds ONE object PER UNIT
    const productTypeIdsToCheck = new Set(); // Use Sets for unique IDs
    const purchaseOrderIdsToCheck = new Set();
    for (const [index, item] of items.entries()) {
        const productIdentifier = `Item ${index + 1} (Type ID: ${item.productTypeId || 'N/A'})`;
        // --- Validate Common Item Data ---
        if (!item.productTypeId || typeof item.productTypeId !== 'string') {
            return next(new errorHandler_1.default(`Missing or invalid Product Type ID for ${productIdentifier}.`, 400));
        }
        if (!item.poId || typeof item.poId !== 'string') {
            return next(new errorHandler_1.default(`Missing or invalid Purchase Order ID (poId) for ${productIdentifier}.`, 400));
        }
        // --- Robust Quantity Validation ---
        const receivedQuantity = item.quantity;
        if (receivedQuantity == null ||
            typeof receivedQuantity !== 'number' ||
            !Number.isInteger(receivedQuantity) || // Ensure it's an integer for creating units
            isNaN(receivedQuantity) ||
            !isFinite(receivedQuantity) ||
            receivedQuantity <= 0) {
            return next(new errorHandler_1.default(`Received Quantity must be a valid positive integer for ${productIdentifier}.`, 400));
        }
        // --- Robust Price Validation ---
        const priceValue = item.price;
        //     if (priceValue == null) {
        //         priceValue==0;
        //         // Allow null price if not provided
        //     }
        //  if (  // Allow 0 price explicitly
        //      typeof priceValue !== 'number' ||
        //      isNaN(priceValue) ||
        //      !isFinite(priceValue) ||
        //      priceValue < 0
        //  ) {
        //       return next(new ErrorHandler(`Price must be a valid non-negative number for ${productIdentifier}.`, 400));
        //   }
        // --- Serial Number (Basic Check - Note: This serial applies to ALL units created from this item line) ---
        // If unique serial per unit is needed, frontend must send an array of serials.
        const serialNumberForBatch = item.serialNumber || null;
        // Optional: Add validation based on your rules if serial is sometimes required
        // if (some_condition && !serialNumberForBatch) { ... }
        // --- Validate and Convert Dates ---
        let manufacturingDateObj = null;
        if (item.manufacturingDate) {
            try {
                manufacturingDateObj = new Date(item.manufacturingDate);
                if (isNaN(manufacturingDateObj.getTime()))
                    throw new Error();
            }
            catch (_b) {
                return next(new errorHandler_1.default(`Invalid Manufacturing Date format for ${productIdentifier}. Use YYYY-MM-DD.`, 400));
            }
        }
        let expiryDateObj = null;
        if (item.expiryDate) {
            try {
                expiryDateObj = new Date(item.expiryDate);
                if (isNaN(expiryDateObj.getTime()))
                    throw new Error();
            }
            catch (_c) {
                return next(new errorHandler_1.default(`Invalid Expiry Date format for ${productIdentifier}. Use YYYY-MM-DD.`, 400));
            }
        }
        if (manufacturingDateObj && expiryDateObj && expiryDateObj < manufacturingDateObj) {
            return next(new errorHandler_1.default(`Expiry Date must be after Manufacturing Date for ${productIdentifier}.`, 400));
        }
        // Collect IDs for existence checks
        productTypeIdsToCheck.add(item.productTypeId);
        purchaseOrderIdsToCheck.add(item.poId);
        // --- *** Create Data for EACH Individual Unit *** ---
        for (let i = 0; i < receivedQuantity; i++) {
            // Add one data object to the array for each unit received
            individualProductCreateData.push({
                productTypeId: item.productTypeId,
                pruchaseOrderId: item.poId,
                warehouseId: warehouse.id, // Use the warehouse ID from the user context
                // IMPORTANT: Assign serial number. If unique per unit is needed, frontend must change.
                // This assigns the same serial (or null) to all units from this line item.
                serialNumber: serialNumberForBatch,
                quantity: 1, // *** Set quantity to 1 for each individual product record ***
                userId: userId,
                status: client_1.Status.INWARDING,
                manufacturingDate: manufacturingDateObj,
                expiryDate: expiryDateObj,
                price: priceValue || null, // Allow null price if not provided
                // rackId is omitted
            });
        }
    } // End of outer loop processing each item line
    // 3. Perform Existence Checks and Create Products within a Transaction
    if (individualProductCreateData.length === 0) {
        // Should not happen if initial validation passed, but as a safeguard
        return next(new errorHandler_1.default('No valid product units to create.', 400));
    }
    try {
        const transactionResult = yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // a. Check ProductTypes
            const existingProductTypes = yield tx.productType.findMany({
                where: { id: { in: [...productTypeIdsToCheck] } }, // Spread Set into array
                select: { id: true }
            });
            if (existingProductTypes.length !== productTypeIdsToCheck.size) {
                const foundIds = new Set(existingProductTypes.map(pt => pt.id));
                const missingIds = [...productTypeIdsToCheck].filter(id => !foundIds.has(id));
                throw new errorHandler_1.default(`Product Type IDs not found: ${missingIds.join(', ')}`, 404);
            }
            // b. Check PurchaseOrder Lines
            const existingPurchaseOrders = yield tx.productPurchaseOrder.findMany({
                where: { id: { in: [...purchaseOrderIdsToCheck] } },
                select: { id: true, status: true, quantity: true } // Include status for PO update logic
            });
            if (existingPurchaseOrders.length !== purchaseOrderIdsToCheck.size) {
                const foundIds = new Set(existingPurchaseOrders.map(po => po.id));
                const missingIds = [...purchaseOrderIdsToCheck].filter(id => !foundIds.has(id));
                throw new errorHandler_1.default(`Purchase Order line items not found: ${missingIds.join(', ')}`, 404);
            }
            // c. Create the individual Product records
            const createResult = yield tx.product.createMany({
                data: individualProductCreateData, // Use the array containing one object per unit
                skipDuplicates: false,
            });
            // Check if the count matches the expected number of *individual units*
            if (createResult.count !== individualProductCreateData.length) {
                console.warn(`Database warning: Expected to create ${individualProductCreateData.length} product units, but reported ${createResult.count}. Check for potential constraint issues or database behavior.`);
                // Depending on strictness, you might throw an error here.
                // throw new ErrorHandler(`Failed to create all expected product units. (${createResult.count}/${individualProductCreateData.length})`, 500);
            }
            // d. Optional: Update PO Status (Logic remains similar, operates on unique PO line IDs)
            const poIdsProcessed = new Set(); // Keep track to update each PO line only once
            for (const item of items) { // Loop through original request items
                if (!poIdsProcessed.has(item.poId)) {
                    const po = existingPurchaseOrders.find(p => p.id === item.poId);
                    if (po) {
                        // --- Simplified PO Status Update Logic ---
                        // Mark as COMPLETED if *any* items from this PO line were received in *this* batch.
                        // More complex logic needed for partial receipts tracking across multiple inwardings.
                        if (po.status === client_1.PurchaseOrderStatus.PENDING) { // Only update if currently PENDING
                            yield tx.productPurchaseOrder.update({
                                where: { id: item.poId },
                                data: { status: client_1.PurchaseOrderStatus.COMPLETED } // Update to COMPLETED
                            });
                            console.log(`Updated PO Line ${item.poId} status to COMPLETED.`);
                        }
                        poIdsProcessed.add(item.poId);
                    }
                }
            }
            return createResult; // Return the result of createMany
        })); // End transaction
        // Update success message to reflect individual units created
        const totalUnitsCreated = transactionResult.count;
        res.status(201).json({
            success: true,
            message: `Successfully created ${totalUnitsCreated} inventory product unit(s).`,
            count: totalUnitsCreated,
        });
    }
    catch (error) {
        // Handle errors (keep existing error handling)
        if (error instanceof errorHandler_1.default) {
            return next(error);
        }
        if (error.code === 'P2002') { /* ... */ }
        console.error("Error creating inwarding entry:", error);
        return next(new errorHandler_1.default('Failed to save inventory entry.', 500));
    }
}));
exports.updateMultipleProductStatus = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id; // Or use another identifier if appropriate
    if (!userId) {
        return next(new errorHandler_1.default("Authentication required.", 401));
    }
    const { productIds, newStatus } = req.body;
    // 1. Validate Input
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
        return next(new errorHandler_1.default('Please provide an array of product IDs.', 400));
    }
    // Ensure all IDs are strings (basic check)
    if (productIds.some(id => typeof id !== 'string')) {
        return next(new errorHandler_1.default('All product IDs must be strings.', 400));
    }
    if (!newStatus) {
        return next(new errorHandler_1.default('Please provide the new status.', 400));
    }
    // 2. Validate the newStatus against the Prisma Enum
    // Check if the provided newStatus is a valid key in the Status enum object
    if (!Object.values(client_1.Status).includes(newStatus)) {
        return next(new errorHandler_1.default(`Invalid status value provided: ${newStatus}.`, 400));
    }
    // 3. Perform the Update using Prisma's updateMany
    try {
        const updateResult = yield db_1.prismaClient.product.updateMany({
            where: {
                // Update only products whose IDs are in the provided array
                id: {
                    in: productIds,
                },
                // Optional: Add more conditions, e.g., only update if current status is 'INWARDING'
                // status: Status.INWARDING,
            },
            data: {
                // Set the new status
                status: newStatus,
                // updatedAt will be automatically handled by Prisma
            },
        });
        // 4. Check how many records were actually updated
        // This helps confirm if the provided IDs existed and met the 'where' criteria
        if (updateResult.count === 0) {
            // This isn't necessarily an error, could mean the products weren't found or already had the target status
            console.warn(`No products found matching IDs [${productIds.join(', ')}] or they already had status ${newStatus}.`);
            // You might want to return a different message or status code depending on requirements
        }
        // 5. Send Success Response
        res.status(200).json({
            success: true,
            message: `Successfully updated status to ${newStatus} for ${updateResult.count} product(s).`,
            count: updateResult.count, // Number of records actually updated
        });
    }
    catch (error) {
        // Handle potential Prisma errors or other issues
        console.error("Error updating product status:", error);
        // Example: Check if the error is because an ID wasn't found (less likely with updateMany unless combined with other strict 'where' clauses)
        return next(new errorHandler_1.default('Failed to update product status.', 500));
    }
}));
exports.createHistoricalEntry = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { userId } = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    // console.log("userId:", req.user?.id);
    // if (!userId ) {
    //     return next(new ErrorHandler("Authentication error: User information is missing.", 401));
    // }
    const warehouse = yield db_1.prismaClient.warehouse.findFirst({
        where: { userId: userId },
        select: { id: true }
    });
    console.log("Warehouse:", warehouse);
    if (!warehouse) {
        return next(new errorHandler_1.default("Authorization error: Warehouse information is missing. Please log in again.", 401));
    }
    const { productTypeId, inwardDate, status, quantity, price, serialNumber, manufacturingDate, expiryDate } = req.body;
    // --- Validation ---
    if (!productTypeId || !inwardDate || !status || !quantity) {
        return next(new errorHandler_1.default("Product, Inward Date, Status, and Quantity are required.", 400));
    }
    if (quantity <= 0 || !Number.isInteger(quantity)) {
        return next(new errorHandler_1.default("Quantity must be a positive integer.", 400));
    }
    if (!Object.values(client_1.Status).includes(status)) {
        return next(new errorHandler_1.default(`Invalid status provided: ${status}.`, 400));
    }
    const historicalInwardDate = new Date(inwardDate);
    if (isNaN(historicalInwardDate.getTime())) {
        return next(new errorHandler_1.default("Invalid Inward Date format.", 400));
    }
    // --- Prepare data for each individual unit ---
    const productsToCreate = [];
    for (let i = 0; i < quantity; i++) {
        productsToCreate.push({
            warehouseId: warehouse === null || warehouse === void 0 ? void 0 : warehouse.id, // Use the warehouse ID from the user context
            productTypeId,
            userId: '9e8f0186-d31e-41c4-8ffd-6f02645d6ea4',
            status,
            quantity: 1, // Each record represents one unit
            price: price || 0,
            serialNumber,
            manufacturingDate: manufacturingDate ? new Date(manufacturingDate) : null,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
            createdAt: historicalInwardDate, // <-- The key feature: Overriding the creation date
            // `pruchaseOrderId` is intentionally omitted as it's now optional
        });
    }
    try {
        const result = yield db_1.prismaClient.product.createMany({
            data: productsToCreate,
        });
        res.status(201).json({
            success: true,
            message: `Successfully added ${result.count} historical product entries.`,
            count: result.count,
        });
    }
    catch (error) {
        console.error("Error creating historical entry:", error);
        return next(new errorHandler_1.default("Failed to create historical entry.", 500));
    }
}));
exports.assembleVehicle = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    // console.log("User ID:", req.user);
    const warehouse = yield db_1.prismaClient.warehouse.findFirst({
        where: { userId: userId },
        select: { id: true }
    });
    // console.log("User ID:", req.user);
    if (!userId || !warehouse) {
        return next(new errorHandler_1.default("Authentication required.", 401));
    }
    const { productIds, vehicleTypeId, chassisNumber, engineNumber, notes } = req.body;
    // 1. Input Validation
    if (!vehicleTypeId) {
        return next(new errorHandler_1.default('Please provide the Vehicle Type ID.', 400));
    }
    if (!chassisNumber || typeof chassisNumber !== 'string' || chassisNumber.trim() === '') {
        return next(new errorHandler_1.default('A unique Chassis Number is required.', 400));
    }
    if (!productIds || !Array.isArray(productIds)) {
        // Allow empty array, but maybe warn or handle differently if needed
        console.warn("Received empty productIds array for new assembly.");
        // return next(new ErrorHandler('Product IDs array is missing or invalid.', 400));
    }
    // Basic check if IDs are provided
    if (productIds.some(id => typeof id !== 'string')) {
        return next(new errorHandler_1.default('All product IDs in the array must be strings.', 400));
    }
    const trimmedChassis = chassisNumber.trim();
    const trimmedEngine = (engineNumber === null || engineNumber === void 0 ? void 0 : engineNumber.trim()) || null;
    // 2. Transactional Assembly Logic
    try {
        // Use '$transaction' to ensure atomicity
        const result = yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // --- Step a: Check Uniqueness (Chassis, Engine) ---
            const existingChassis = yield tx.vehicle.findUnique({ where: { chassisNumber: trimmedChassis }, select: { id: true } });
            if (existingChassis) {
                throw new errorHandler_1.default(`Chassis Number '${trimmedChassis}' already exists.`, 409); // Conflict
            }
            if (trimmedEngine) {
                const existingEngine = yield tx.vehicle.findUnique({ where: { engineNumber: trimmedEngine }, select: { id: true } });
                if (existingEngine) {
                    throw new errorHandler_1.default(`Engine Number '${trimmedEngine}' already exists.`, 409);
                }
            }
            // --- Step b: Fetch Vehicle Type and its BOM ---
            const vehicleTypeDef = yield tx.vehicleType.findUnique({
                where: { id: vehicleTypeId },
                include: {
                    // Use the correct relation name defined on VehicleType model
                    requiredParts: {
                        select: { productTypeId: true, quantityNeeded: true }
                    },
                }
            });
            if (!vehicleTypeDef) {
                throw new errorHandler_1.default(`Vehicle Type with ID ${vehicleTypeId} not found.`, 404);
            }
            if (!vehicleTypeDef.requiredParts) {
                // This suggests a schema issue or the include failed
                throw new errorHandler_1.default(`Could not load required parts (BOM) for Vehicle Type ${vehicleTypeId}.`, 500);
            }
            // Create a map of the required Bill of Materials { productTypeId: quantityNeeded }
            const requiredBOM = new Map();
            vehicleTypeDef.requiredParts.forEach((part) => {
                requiredBOM.set(part.productTypeId, part.quantityNeeded);
            });
            // --- Step c: Fetch and Validate Consumable Products ---
            let consumedProducts = [];
            if (productIds.length > 0) {
                consumedProducts = yield tx.product.findMany({
                    where: {
                        id: { in: productIds },
                        status: client_1.Status.PDI_LINE // Crucial: Only consume parts from PDI line
                    },
                    select: { id: true, productTypeId: true, status: true }
                });
                // Verify all *provided* IDs were found and in the correct status
                if (consumedProducts.length !== productIds.length) {
                    const foundIds = new Set(consumedProducts.map(p => p.id));
                    const missingOrInvalidIds = productIds.filter(id => !foundIds.has(id));
                    throw new errorHandler_1.default(`Cannot consume parts. Invalid, missing, or not on PDI line: ${missingOrInvalidIds.join(', ')}`, 400);
                }
            }
            // --- Step d: Calculate Consumed Counts ---
            const consumedCounts = new Map();
            consumedProducts.forEach(product => {
                // Ensure productTypeId is not null before counting
                if (product.productTypeId) {
                    consumedCounts.set(product.productTypeId, (consumedCounts.get(product.productTypeId) || 0) + 1);
                }
                else {
                    // This case should ideally not happen if your data is clean, but good to be aware of
                    console.warn(`Product with ID ${product.id} is missing productTypeId during assembly.`);
                }
            });
            // --- Step e: Determine Vehicle Status based on BOM Completion ---
            let isAssemblyComplete = true;
            const missingPartsInfo = [];
            // Check if all required BOM parts are met by the consumed parts
            requiredBOM.forEach((requiredQty, typeId) => {
                const consumedQty = consumedCounts.get(typeId) || 0;
                if (consumedQty < requiredQty) {
                    isAssemblyComplete = false;
                    missingPartsInfo.push({ typeId: typeId, required: requiredQty, consumed: consumedQty });
                }
                // Optional: Strict check for over-consumption
                if (consumedQty > requiredQty) {
                    console.warn(`Over-consumption detected for type ${typeId} on vehicle ${trimmedChassis}. Required: ${requiredQty}, Consumed: ${consumedQty}`);
                    // Decide if this should throw an error:
                    // throw new ErrorHandler(`Consumed ${consumedQty} of type ${typeId}, but only ${requiredQty} required.`, 400);
                }
            });
            // Optional: Strict check for parts consumed that are *not* in the BOM
            consumedCounts.forEach((consumedQty, typeId) => {
                if (!requiredBOM.has(typeId)) {
                    console.warn(`Consumed part type ${typeId} (Qty: ${consumedQty}) which is not in the BOM for vehicle ${trimmedChassis}.`);
                    // Decide if this should throw an error:
                    // throw new ErrorHandler(`Consumed part type ${typeId} which is not in the BOM.`, 400);
                }
            });
            // Set the initial vehicle status based on completeness
            const initialVehicleStatus = isAssemblyComplete ? client_1.VehicleStatus.PDI_COMPLETED : client_1.VehicleStatus.AWAITING_PARTS;
            // --- Step f: Create the Vehicle Record ---
            const newVehicleRecord = yield tx.vehicle.create({
                data: {
                    warehouseId: warehouse === null || warehouse === void 0 ? void 0 : warehouse.id, // Use the warehouse ID from the user context
                    vehicleTypeId: vehicleTypeId,
                    chassisNumber: trimmedChassis,
                    engineNumber: trimmedEngine,
                    status: initialVehicleStatus, // Set calculated status
                    userId: userId,
                    assemblyStarted: new Date(),
                    // Set completion time only if assembly is complete according to BOM
                    assemblyCompleted: isAssemblyComplete ? new Date() : null,
                    notes: notes,
                },
                // Optionally include the vehicleType in the return if needed by frontend immediately
                // include: { vehicleType: { select: { name: true, model: true } } }
            });
            // --- Step g: Update Consumed Product Status (if any parts were consumed) ---
            if (consumedProducts.length > 0) {
                const consumedProductIds = consumedProducts.map(p => p.id);
                const updateProductStatusResult = yield tx.product.updateMany({
                    where: { id: { in: consumedProductIds } },
                    data: {
                        status: client_1.Status.COMPLETED // Mark consumed parts as COMPLETED (or a specific CONSUMED status if you add one)
                    }
                });
                // Add stricter check if needed
                if (updateProductStatusResult.count !== consumedProductIds.length) {
                    console.warn(`DB Warning: Attempted to update status for ${consumedProductIds.length} products, but ${updateProductStatusResult.count} were updated.`);
                    // Consider throwing an error to ensure consistency
                    // throw new ErrorHandler(`Failed to update status for all consumed parts. Transaction rolled back.`, 500);
                }
            }
            // --- Step h: Create ConsumedPart Records (if any parts were consumed) ---
            // Make sure your ConsumedPart model relates productId to Product(id)
            if (consumedProducts.length > 0) {
                const consumedPartData = consumedProducts.map(prod => ({
                    vehicleId: newVehicleRecord.id, // Link to the new vehicle
                    productId: prod.id, // Link to the specific Product instance consumed
                    quantity: 1, // Assuming each Product record is one unit
                    assemblyDate: new Date(), // Can use default(now()) in schema too
                    // Add batchNumber etc. if available on Product record and needed here
                }));
                yield tx.consumedPart.createMany({
                    data: consumedPartData
                });
            }
            // Transaction successful, return relevant data
            return {
                vehicle: newVehicleRecord,
                isComplete: isAssemblyComplete,
                missingPartsInfo: isAssemblyComplete ? [] : missingPartsInfo // Only return missing info if incomplete
            };
        }), {
            maxWait: 10000, // default 2000ms
            timeout: 20000, // default 5000ms
        }); // End transaction
        // Send success response back to the client
        res.status(201).json({
            success: true,
            message: `Vehicle ${result.vehicle.chassisNumber} assembly ${result.isComplete ? 'completed (Status: PDI_COMPLETED)' : 'started (Status: AWAITING_PARTS)'}.`,
            vehicle: result.vehicle,
            isComplete: result.isComplete,
            missingParts: result.missingPartsInfo
        });
    }
    catch (error) {
        // Handle known errors (like validation errors from ErrorHandler)
        if (error instanceof errorHandler_1.default) {
            return next(error);
        }
        // Handle specific Prisma errors
        if (error.code === 'P2002') { // Unique constraint violation
            const target = (_c = (_b = error.meta) === null || _b === void 0 ? void 0 : _b.target) === null || _c === void 0 ? void 0 : _c.join(', ');
            return next(new errorHandler_1.default(`Unique constraint failed: ${target}. Check Chassis/Engine Number.`, 409));
        }
        // Handle generic errors
        console.error("Error assembling vehicle:", error);
        return next(new errorHandler_1.default('Failed to process vehicle assembly.', 500));
    }
}));
exports.checkPartAvailability = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { productTypeIds } = req.body;
    if (!productTypeIds || !Array.isArray(productTypeIds) || productTypeIds.length === 0) {
        return next(new errorHandler_1.default("Please provide Product Type IDs to check.", 400));
    }
    // Define the statuses where parts are considered 'available' for assembly
    const availableStatuses = [
        client_1.Status.STORE,
        client_1.Status.Pre_QUALITY_CONTROL,
        client_1.Status.INWARDING // Decide if inwarding items are immediately available
    ];
    try {
        // Group by productTypeId and status, and count occurrences
        const availabilityCounts = yield db_1.prismaClient.product.groupBy({
            by: ['productTypeId', 'status'],
            where: {
                productTypeId: { in: productTypeIds },
                status: { in: availableStatuses }
            },
            _count: {
                id: true // Count the number of records (units)
            },
        });
        // Fetch Product Type names for better response data
        const typeDetails = yield db_1.prismaClient.productType.findMany({
            where: { id: { in: productTypeIds } },
            select: { id: true, name: true, productcode: true }
        });
        const typeMap = new Map(typeDetails.map(t => [t.id, t]));
        // Process the counts into a more usable format
        const availabilityResult = {};
        productTypeIds.forEach(id => {
            const details = typeMap.get(id);
            availabilityResult[id] = {
                name: details === null || details === void 0 ? void 0 : details.name,
                code: details === null || details === void 0 ? void 0 : details.productcode,
                available: 0,
                locations: {}
            };
        });
        availabilityCounts.forEach(group => {
            if (group.productTypeId && availabilityResult[group.productTypeId]) {
                const count = group._count.id;
                availabilityResult[group.productTypeId].available += count;
                availabilityResult[group.productTypeId].locations[group.status] = count;
            }
        });
        res.status(200).json({
            success: true,
            availability: availabilityResult
        });
    }
    catch (error) {
        console.error("Error checking part availability:", error);
        return next(new errorHandler_1.default('Failed to check part availability.', 500));
    }
}));
exports.addPartsToVehicle = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Authentication required.", 401));
    }
    const { vehicleId, productIdsToAdd, notes } = req.body;
    // 1. Validation
    if (!vehicleId) {
        return next(new errorHandler_1.default("Vehicle ID is required.", 400));
    }
    if (!productIdsToAdd || !Array.isArray(productIdsToAdd) || productIdsToAdd.length === 0) {
        return next(new errorHandler_1.default("Please provide product IDs to add.", 400));
    }
    // 2. Transaction
    try {
        const result = yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            // a. Fetch the Vehicle, its Type, BOM, and *currently* Consumed Parts
            const vehicle = yield tx.vehicle.findUnique({
                where: { id: vehicleId },
                include: {
                    vehicleType: {
                        include: { requiredParts: { select: { productTypeId: true, quantityNeeded: true } } }
                    },
                    consumedParts: {
                        select: { product: { select: { productTypeId: true } } } // Select type ID of consumed product instance
                    }
                }
            });
            if (!vehicle) {
                throw new errorHandler_1.default(`Vehicle ${vehicleId} not found.`, 404);
            }
            if (vehicle.status !== client_1.VehicleStatus.AWAITING_PARTS) {
                throw new errorHandler_1.default(`Vehicle ${vehicleId} is not awaiting parts (Status: ${vehicle.status}).`, 400);
            }
            if (!((_a = vehicle.vehicleType) === null || _a === void 0 ? void 0 : _a.requiredParts)) {
                throw new errorHandler_1.default(`Could not load BOM for vehicle type ${vehicle.vehicleTypeId}.`, 500);
            }
            // b. Fetch the *new* Products to be added (must be on PDI Line)
            const newProductsToAdd = yield tx.product.findMany({
                where: { id: { in: productIdsToAdd }, status: client_1.Status.PDI_LINE },
                select: { id: true, productTypeId: true, status: true }
            });
            if (newProductsToAdd.length !== productIdsToAdd.length) {
                const foundIds = new Set(newProductsToAdd.map(p => p.id));
                const missingOrInvalid = productIdsToAdd.filter(id => !foundIds.has(id));
                throw new errorHandler_1.default(`Invalid or missing PDI Line products to add: ${missingOrInvalid.join(', ')}`, 400);
            }
            //b.1
            const requiredBOMMap = new Map();
            vehicle.vehicleType.requiredParts.forEach(part => { requiredBOMMap.set(part.productTypeId, part.quantityNeeded); });
            const currentConsumedCountsMap = new Map();
            vehicle.consumedParts.forEach(cp => {
                if (cp.product.productTypeId) {
                    currentConsumedCountsMap.set(cp.product.productTypeId, (currentConsumedCountsMap.get(cp.product.productTypeId) || 0) + 1);
                }
            });
            const partsAddedByType = new Map();
            newProductsToAdd.forEach(product => {
                if (product.productTypeId) {
                    partsAddedByType.set(product.productTypeId, (partsAddedByType.get(product.productTypeId) || 0) + 1);
                }
            });
            let validationErrorMessage = "";
            partsAddedByType.forEach((addedQty, typeId) => {
                const required = requiredBOMMap.get(typeId);
                const currentlyConsumed = currentConsumedCountsMap.get(typeId) || 0;
                if (required === undefined) { // Part type not in BOM at all
                    validationErrorMessage += `Part type ${typeId} is not required by the BOM. `;
                }
                else if (currentlyConsumed >= required) { // Requirement already met
                    validationErrorMessage += `Requirement for part type ${typeId} (required: ${required}) is already met (consumed: ${currentlyConsumed}). `;
                }
                else if (currentlyConsumed + addedQty > required) { // Adding these parts would exceed requirement
                    validationErrorMessage += `Adding ${addedQty} of part type ${typeId} would exceed requirement (required: ${required}, already consumed: ${currentlyConsumed}). `;
                }
            });
            if (validationErrorMessage) {
                // Combine messages and throw an error before proceeding
                throw new errorHandler_1.default(`Cannot add parts: ${validationErrorMessage.trim()}`, 400);
            }
            // c. Recalculate BOM Status (Current + New)
            const requiredBOM = {};
            vehicle.vehicleType.requiredParts.forEach(part => { requiredBOM[part.productTypeId] = part.quantityNeeded; });
            const currentConsumedCounts = {};
            vehicle.consumedParts.forEach(cp => {
                if (cp.product.productTypeId) { // Product instances should have a type
                    currentConsumedCounts[cp.product.productTypeId] = (currentConsumedCounts[cp.product.productTypeId] || 0) + 1;
                }
            });
            const newConsumedCounts = Object.assign({}, currentConsumedCounts); // Copy current counts
            newProductsToAdd.forEach(product => {
                if (product.productTypeId) {
                    newConsumedCounts[product.productTypeId] = (newConsumedCounts[product.productTypeId] || 0) + 1;
                }
            });
            // Check if complete *after* adding new parts
            let isNowComplete = true;
            let stillMissingParts = [];
            for (const reqTypeId in requiredBOM) {
                const consumed = newConsumedCounts[reqTypeId] || 0;
                const required = requiredBOM[reqTypeId];
                if (consumed < required) {
                    isNowComplete = false;
                    stillMissingParts.push({ typeId: reqTypeId, required: required, consumed: consumed });
                }
                // Optional: Check for over-consumption again
                // if (consumed > required) { /* Handle error */ }
            }
            const newVehicleStatus = isNowComplete ? client_1.VehicleStatus.PDI_COMPLETED : client_1.VehicleStatus.AWAITING_PARTS;
            // d. Update the Vehicle Status (and completion date if now complete)
            yield tx.vehicle.update({
                where: { id: vehicleId },
                data: {
                    status: newVehicleStatus,
                    assemblyCompleted: isNowComplete ? new Date() : null, // Set completion date only if complete
                    // Optionally append to notes:
                    // notes: vehicle.notes ? `${vehicle.notes}\nAdded parts on ${new Date().toISOString()}. ${notes || ''}` : `Added parts on ${new Date().toISOString()}. ${notes || ''}`
                }
            });
            // e. Update Added Product Status
            yield tx.product.updateMany({
                where: { id: { in: newProductsToAdd.map(p => p.id) } },
                data: { status: client_1.Status.COMPLETED }
            });
            // f. Create ConsumedPart Records for the newly added parts
            const newConsumedPartData = newProductsToAdd.map(prod => ({
                vehicleId: vehicleId,
                productId: prod.id,
                quantity: 1,
            }));
            yield tx.consumedPart.createMany({ data: newConsumedPartData });
            return { vehicleId, isNowComplete, stillMissingParts };
        })); // End transaction
        res.status(200).json({
            success: true,
            message: `Successfully added ${productIdsToAdd.length} part(s) to Vehicle ${result.vehicleId}. Assembly ${result.isNowComplete ? 'completed' : 'still awaiting parts'}.`,
            vehicleId: result.vehicleId,
            isComplete: result.isNowComplete,
            missingParts: result.isNowComplete ? [] : result.stillMissingParts
        });
    }
    catch (error) {
        if (error instanceof errorHandler_1.default) {
            return next(error);
        }
        console.error("Error adding parts to vehicle:", error);
        return next(new errorHandler_1.default('Failed to add parts to vehicle.', 500));
    }
}));
// --- Add Controller to get AWAITING_PARTS vehicles ---
exports.getAwaitingPartsVehicles = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const vehicles = yield db_1.prismaClient.vehicle.findMany({
        where: {
            status: client_1.VehicleStatus.AWAITING_PARTS
        },
        include: {
            vehicleType: { select: { name: true, model: true } }, // Include basic type info
            // Include currently consumed parts count or details if needed for UI
            _count: { select: { consumedParts: true } }
        },
        orderBy: { createdAt: 'asc' } // Or assemblyStarted
    });
    res.status(200).json({
        success: true,
        count: vehicles.length,
        vehicles: vehicles,
    });
}));
exports.getVehicleDetailsWithParts = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { vehicleId } = req.params;
    if (!vehicleId) {
        return next(new errorHandler_1.default("Vehicle ID is required.", 400));
    }
    const vehicleDetails = yield db_1.prismaClient.vehicle.findUnique({
        where: { id: vehicleId },
        include: {
            // Include Vehicle Type and its required parts (BOM)
            vehicleType: {
                include: {
                    requiredParts: {
                        include: {
                            // Include ProductType details for display
                            productType: {
                                select: { id: true, name: true, productcode: true }
                            }
                        }
                    }
                }
            },
            // Include the ConsumedPart records linked to this vehicle
            consumedParts: {
                select: {
                    id: true, // ConsumedPart record ID
                    productId: true, // ID of the specific Product instance consumed
                    assemblyDate: true,
                    // Include the related Product instance's ProductType for easy grouping
                    product: {
                        select: {
                            productTypeId: true // Essential for matching against BOM
                        }
                    }
                }
            }
            // Include other vehicle details if needed
        }
    });
    if (!vehicleDetails) {
        return next(new errorHandler_1.default(`Vehicle with ID ${vehicleId} not found.`, 404));
    }
    // Optional: Format the response slightly if needed, e.g., calculate consumed counts here
    // Or leave it for the frontend to process
    res.status(200).json({
        success: true,
        vehicle: vehicleDetails
    });
}));
exports.getVehiclesByStatus = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("User not authenticated", 401));
    }
    const statusNameParam = req.params.statusName;
    if (!statusNameParam) {
        return next(new errorHandler_1.default("Status parameter is missing.", 400));
    }
    // Validate status name against VehicleStatus enum
    const validStatuses = Object.values(client_1.VehicleStatus);
    if (!validStatuses.includes(statusNameParam)) {
        return next(new errorHandler_1.default(`Invalid vehicle status value: '${statusNameParam}'. Valid statuses are: ${validStatuses.join(', ')}`, 400));
    }
    const requestedStatus = statusNameParam;
    // Fetch vehicles
    const vehicles = yield db_1.prismaClient.vehicle.findMany({
        where: {
            status: requestedStatus
        },
        include: {
            vehicleType: { select: { id: true, name: true, model: true } },
            user: { select: { id: true, name: true } } // User who assembled/created
            // Add other includes like _count for parts if needed
        },
        orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({
        success: true,
        status: requestedStatus,
        count: vehicles.length,
        vehicles: vehicles // Send the array of found vehicles
    });
}));
exports.updateMultipleVehicleStatus = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Authentication required.", 401));
    }
    const { vehicleIds, newStatus } = req.body;
    // Validate Input
    if (!vehicleIds || !Array.isArray(vehicleIds) || vehicleIds.length === 0) {
        return next(new errorHandler_1.default('Please provide an array of vehicle IDs.', 400));
    }
    if (vehicleIds.some(id => typeof id !== 'string')) {
        return next(new errorHandler_1.default('All vehicle IDs must be strings.', 400));
    }
    if (!newStatus) {
        return next(new errorHandler_1.default('Please provide the new status.', 400));
    }
    // Validate the newStatus against the VehicleStatus Enum
    if (!Object.values(client_1.VehicleStatus).includes(newStatus)) {
        return next(new errorHandler_1.default(`Invalid vehicle status value: ${newStatus}.`, 400));
    }
    try {
        // Use updateMany on the Vehicle model
        const updateResult = yield db_1.prismaClient.vehicle.updateMany({
            where: {
                id: { in: vehicleIds },
                // Optional: Add condition e.g., only update if status is PDI_COMPLETED
                // status: VehicleStatus.PDI_COMPLETED
            },
            data: {
                status: newStatus,
                // Optionally update completion date if moving to COMPLETED
                // ...(newStatus === VehicleStatus.COMPLETED && { finalCompletionDate: new Date() }) // Example field
            },
        });
        if (updateResult.count === 0) { /* ... warning log ... */ }
        res.status(200).json({
            success: true,
            message: `Successfully updated status to ${newStatus} for ${updateResult.count} vehicle(s).`,
            count: updateResult.count,
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("something went wrong ", 400));
    }
}));
exports.getDashboardSummary = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
    if (!userId) {
        return next(new errorHandler_1.default("Authentication required.", 401));
    }
    try {
        // 1. --- Available Vehicles (Status = COMPLETED) ---
        const availableVehiclesCount = yield db_1.prismaClient.vehicle.count({
            where: {
                status: client_1.VehicleStatus.COMPLETED // Count only fully completed vehicles
            }
        });
        // 2. --- Material Availability (More Complex - Example Logic) ---
        // This requires checking inventory against BOMs. It can be resource-intensive.
        // We'll provide a simplified placeholder. A dedicated service might be better for real-time accuracy.
        // Fetch all active Vehicle Model Definitions and their BOMs
        const activeModels = yield db_1.prismaClient.vehicleModelDefinition.findMany({
            where: { isActive: true },
            include: {
                requiredParts: {
                    select: { productTypeId: true, quantityRequired: true }
                },
                // Include category directly if available, or fetch VehicleType if needed
                // vehicleType: { select: { category: true } } // Assuming VehicleModelDefinition links to VehicleType which has category
            }
        });
        // Fetch current available inventory counts (e.g., in STORE status) grouped by type
        const availableInventory = yield db_1.prismaClient.product.groupBy({
            by: ['productTypeId'],
            where: {
                status: client_1.Status.STORE, // Check parts in STORE status
                productTypeId: { not: null } // Ensure productTypeId is not null
            },
            _count: {
                id: true // Count individual units
            },
        });
        // Convert inventory counts to a Map for easy lookup
        const inventoryMap = new Map();
        availableInventory.forEach(item => {
            if (item.productTypeId) { // Check again for null safety
                inventoryMap.set(item.productTypeId, item._count.id);
            }
        });
        // Calculate how many of each model *could* be built
        let buildableTwoWheelers = 0;
        let buildableThreeWheelers = 0;
        activeModels.forEach(model => {
            let canBuildCount = Infinity; // Start assuming we can build many
            let isPossible = true;
            if (!model.requiredParts || model.requiredParts.length === 0) {
                isPossible = false; // Cannot build if BOM is empty
                console.warn(`Model ${model.name} has no required parts defined.`);
            }
            else {
                for (const part of model.requiredParts) {
                    const availableCount = inventoryMap.get(part.productTypeId) || 0;
                    if (availableCount < part.quantityRequired) {
                        isPossible = false; // Not enough of this part
                        canBuildCount = 0; // Can't build any
                        break; // No need to check other parts for this model
                    }
                    // Calculate how many full sets of this part we have
                    const setsPossibleForThisPart = Math.floor(availableCount / part.quantityRequired);
                    canBuildCount = Math.min(canBuildCount, setsPossibleForThisPart);
                }
            }
            if (isPossible && canBuildCount > 0) {
                // Check model category (assuming it's directly on VehicleModelDefinition)
                if (model.category === client_1.VehicleCategory.TWO_WHEELER) {
                    buildableTwoWheelers += canBuildCount;
                }
                else if (model.category === client_1.VehicleCategory.THREE_WHEELER) {
                    buildableThreeWheelers += canBuildCount;
                }
            }
        });
        // 3. --- Shortage Items (Simplified Example) ---
        // Count product types below minStockLevel (if defined) in 'STORE'
        const lowStockProducts = yield db_1.prismaClient.productType.findMany({
            where: {
                minStockLevel: { gt: 0 } // Only consider types with a min stock level defined
            },
            select: { id: true, minStockLevel: true, name: true } // Include name for potential detail view
        });
        const lowStockProductIds = lowStockProducts.map(pt => pt.id);
        let shortageCount = 0;
        if (lowStockProductIds.length > 0) {
            const currentStockCounts = yield db_1.prismaClient.product.groupBy({
                by: ['productTypeId'],
                where: {
                    productTypeId: { in: lowStockProductIds },
                    status: client_1.Status.STORE // Check STORE status inventory
                },
                _count: { id: true }
            });
            const currentStockMap = new Map();
            currentStockCounts.forEach(item => {
                if (item.productTypeId) {
                    currentStockMap.set(item.productTypeId, item._count.id);
                }
            });
            lowStockProducts.forEach(pt => {
                const currentStock = currentStockMap.get(pt.id) || 0;
                if (pt.minStockLevel && currentStock < pt.minStockLevel) {
                    shortageCount++; // Increment count for each type below minimum
                    // You could also calculate the actual shortage amount (minStockLevel - currentStock)
                }
            });
        }
        // 4. --- Monthly Production Data (Example: Completed Vehicles This Year) ---
        const currentYear = new Date().getFullYear();
        const startOfYear = new Date(currentYear, 0, 1); // Jan 1st
        const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59); // Dec 31st
        const monthlyProduction = yield db_1.prismaClient.vehicle.groupBy({
            by: ['assemblyCompleted'], // Group by the completion date field
            where: {
                status: client_1.VehicleStatus.COMPLETED,
                assemblyCompleted: {
                    gte: startOfYear,
                    lte: endOfYear,
                }
            },
            _count: {
                id: true // Count vehicles completed in each group
            },
            orderBy: {
                assemblyCompleted: 'asc' // Order by date
            }
        });
        // Aggregate counts by month
        const monthlyCounts = Array(12).fill(null).map((_, i) => ({
            // Use short month names
            month: new Date(currentYear, i, 1).toLocaleString('default', { month: 'short' }),
            value: 0
        }));
        monthlyProduction.forEach(group => {
            if (group.assemblyCompleted) {
                const monthIndex = group.assemblyCompleted.getMonth(); // 0 = Jan, 1 = Feb, ...
                monthlyCounts[monthIndex].value += group._count.id;
            }
        });
        // 5. --- Assemble Response ---
        const summaryData = {
            availableVehiclesCount,
            materialAvailability: {
                buildableTwoWheelers,
                buildableThreeWheelers
            },
            shortageItemsCount: shortageCount,
            monthlyProduction: monthlyCounts
        };
        res.status(200).json({
            success: true,
            summary: summaryData
        });
    }
    catch (error) {
        console.error("Error fetching dashboard summary:", error);
        return next(new errorHandler_1.default('Failed to fetch dashboard summary.', 500));
    }
}));
exports.getProductTypeById = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { productTypeId } = req.params; // ID is likely string/UUID
    if (!productTypeId) {
        return next(new errorHandler_1.default('Product Type ID is required.', 400));
    }
    const productType = yield db_1.prismaClient.productType.findUnique({
        where: { id: productTypeId },
        // Include related data if needed for display (e.g., associated products)
    });
    if (!productType) {
        return next(new errorHandler_1.default(`Product Type with ID ${productTypeId} not found.`, 404));
    }
    res.status(200).json({ success: true, productType });
}));
/** UPDATE ProductType Details */
exports.updateProductType = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { productTypeId } = req.params; // ID is likely string/UUID
    if (!productTypeId) {
        return next(new errorHandler_1.default('Product Type ID is required.', 400));
    }
    // Explicitly type the update payload
    const { name, productcode, description, category, unit, minStockLevel, maxStockLevel, reorderPoint } = req.body;
    // Validate required fields for update (e.g., name, code are usually essential)
    if (!name && !productcode) {
        // Adjust based on what fields are truly editable/required
        return next(new errorHandler_1.default('Product Name or Code must be provided for update.', 400));
    }
    // Validate Enum values if provided
    // if (category && !Object.values(Category).includes(category)) {
    //     return next(new ErrorHandler(`Invalid category value: ${category}`, 400));
    // }
    //  if (unit && !Object.values(Unit).includes(unit)) {
    //     return next(new ErrorHandler(`Invalid unit value: ${unit}`, 400));
    // }
    // Convert numeric fields (handle potential string input)
    const parsedMinStock = minStockLevel !== undefined && minStockLevel !== null ? parseInt(String(minStockLevel), 10) : undefined;
    const parsedMaxStock = maxStockLevel !== undefined && maxStockLevel !== null ? parseInt(String(maxStockLevel), 10) : undefined;
    const parsedReorderPoint = reorderPoint !== undefined && reorderPoint !== null ? parseInt(String(reorderPoint), 10) : undefined;
    // Add validation for numeric fields if needed (e.g., check isNaN)
    try {
        const updatedProductType = yield db_1.prismaClient.productType.update({
            where: { id: productTypeId },
            data: Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (name && { name })), (productcode && { productcode })), (description && { description })), { description: description !== undefined ? description : undefined }), (category && { category })), (unit && { unit })), (parsedMinStock !== undefined && !isNaN(parsedMinStock) && { minStockLevel: parsedMinStock })), (parsedMaxStock !== undefined && !isNaN(parsedMaxStock) && { maxStockLevel: parsedMaxStock })), { 
                // Handle setting reorderPoint to null if needed
                reorderPoint: parsedReorderPoint !== undefined && !isNaN(parsedReorderPoint) ? parsedReorderPoint : (reorderPoint === null ? null : undefined) }),
        });
        res.status(200).json({ success: true, message: 'Product Type updated successfully.', productType: updatedProductType });
    }
    catch (error) {
        if (error.code === 'P2025') {
            return next(new errorHandler_1.default(`Product Type ${productTypeId} not found.`, 404));
        }
        if (error.code === 'P2002') {
            const target = (_b = (_a = error.meta) === null || _a === void 0 ? void 0 : _a.target) === null || _b === void 0 ? void 0 : _b.join(', ');
            return next(new errorHandler_1.default(`Unique constraint violation: ${target}.`, 409));
        }
        console.error("Update product type error:", error);
        return next(new errorHandler_1.default('Failed to update product type.', 500));
    }
}));
exports.findSuppliersForProductType = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { productTypeId } = req.params;
    if (!productTypeId) {
        return next(new errorHandler_1.default("Product Type ID is required.", 400));
    }
    // Find distinct vendor IDs from PO lines for this product type
    const poLines = yield db_1.prismaClient.productPurchaseOrder.findMany({
        where: {
            productId: productTypeId // Assuming 'productId' on PO model links to ProductType ID
        },
        select: {
            vendorId: true // Select only the vendor ID
        },
        distinct: ['vendorId'] // Get unique vendor IDs
    });
    const vendorIds = poLines.map(line => line.vendorId).filter(id => id !== null); // Filter out potential nulls and assert type
    if (vendorIds.length === 0) {
        return res.status(200).json({
            success: true,
            message: "No past suppliers found for this product type.",
            suppliers: []
        });
    }
    // Fetch details for these vendors
    const suppliers = yield db_1.prismaClient.vendor.findMany({
        where: {
            id: { in: vendorIds }
        },
        select: {
            id: true,
            vendorName: true,
            vendorCode: true
        }
    });
    res.status(200).json({
        success: true,
        suppliers: suppliers
    });
}));
// export const getAllVehicleTypes = catchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
//     // Optional: Check user authentication if listing types is restricted
//     const userId = req.user?.id;
//     if (!userId) {
//         // Remove this if listing is public
//         // return next(new ErrorHandler("User not authenticated", 401));
//     }
//     // Fetch all vehicle types, include count of required parts
//     const vehicleTypesData = await prisma.vehicleType.findMany({
//         select: {
//             id: true,
//             name: true, // e.g., "2 Wheeler - samplevehicle"
//             model: true, // e.g., "samplevehicle"
//             // Use _count to efficiently get the number of associated parts
//             _count: {
//                 select: {
//                     // Use the CORRECT relation name defined in your VehicleType model
//                     // Example: Assuming it's 'requiredParts' linking to 'VehicleTypePart'
//                     requiredParts: true
//                 }
//             }
//             // Add other fields if needed for the list, e.g., 'category'
//         },
//         orderBy: {
//             name: 'asc' // Sort alphabetically for consistent dropdown order
//         }
//     });
//     // Format the response for easier frontend consumption
//     const formattedVehicleTypes = vehicleTypesData.map(vt => ({
//         id: vt.id,
//         name: vt.name,
//         model: vt.model,
//         // Access the count using the relation name used in _count.select
//         partsCount: vt._count.requiredParts
//     }));
//     res.status(200).json({
//         success: true,
//         count: formattedVehicleTypes.length,
//         vehicleTypes: formattedVehicleTypes, // Send the formatted list
//     });
// });
// // Update user profile
// export const updateProfile = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     const { name, contactNumber, profileImage } = req.body;
//     if (!userId) {
//         return next(new ErrorHandler("Please login to access this resource", 401));
//     }
//     const updateData: any = {};
//     if (name) updateData.name = name;
//     if (contactNumber) updateData.contactNumber = contactNumber;
//     if (profileImage) updateData.profileImage = profileImage;
//     const user = await prismaClient.user.update({
//         where: { id: userId },
//         data: updateData,
//         select: {
//             id: true,
//             email: true,
//             contactNumber: true,
//             name: true,
//             role: true,
//             profileImage: true,
//             updatedAt: true
//         }
//     });
//     res.status(200).json({
//         success: true,
//         message: "Profile updated successfully",
//         user
//     });
// });
// // Change password
// export const changePassword = catchAsyncError(async (req: Request, res: Response, next: any) => {
//     const userId = req.user?.id;
//     const { currentPassword, newPassword } = req.body;
//     if (!userId) {
//         return next(new ErrorHandler("Please login to access this resource", 401));
//     }
//     if (!currentPassword || !newPassword) {
//         return next(new ErrorHandler("Please provide current and new password", 400));
//     }
//     const user = await prismaClient.user.findUnique({
//         where: { id: userId }
//     });
//     if (!user) {
//         return next(new ErrorHandler("User not found", 404));
//     }
//     const hashedCurrentPassword = await generateHash(user.salt, currentPassword);
//     if (hashedCurrentPassword !== user.password) {
//         return next(new ErrorHandler("Current password is incorrect", 401));
//     }
//     const newSalt = randomBytes(32).toString("hex");
//     const hashedNewPassword = await generateHash(newSalt, newPassword);
//     await prismaClient.user.update({
//         where: { id: userId },
//         data: {
//             password: hashedNewPassword,
//             salt: newSalt
//         }
//     });
//     res.status(200).json({
//         success: true,
//         message: "Password changed successfully"
//     });
// });
// Logout user
exports.logout = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    res
        .status(201)
        .cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
        // secure:true,
        sameSite: "none",
    })
        .json({
        success: true,
        message: "Logout successfully",
    });
}));
// Get user profile
const getUserById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return db_1.prismaClient.user.findFirst({
            where: { id },
            select: {
                id: true,
                contactNumber: true,
                email: true,
                salt: true,
                role: true,
                profileImage: true,
                warehouse: true,
            },
        });
    }
    catch (error) {
        console.error(error);
        return null;
    }
});
exports.getUserById = getUserById;
