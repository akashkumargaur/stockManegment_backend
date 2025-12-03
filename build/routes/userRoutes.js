"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const vendorControllers_1 = require("../controllers/vendorControllers");
// import { createSchool, userInfo, loginForStudent, loginForTeacher, logout, createStudent, loginForSchool,createTeacher, updateProfile, createAdmin, UploadImg, UploadImgurl, UploadImgProfile } from '../controllers/userControllers';
// import { createTeacher } from '../controllers/teacherControllers'; // Import from teacherControllers
const Auth_1 = require("../middleware/Auth");
const userControllers_1 = require("../controllers/userControllers");
const router = express_1.default.Router();
// Public routes (no authentication required)
router.post("/login/admin", userControllers_1.loginUser);
// router.post("/login/student", loginForStudent);
// router.post("/login/teacher", loginForTeacher);
// // Protected routes (authentication required)
// // register a new admin
// router.route("/createAdmin").post( createAdmin)
// router.use(isAuthenticated);
// // register a new student
// router.route("/create-student").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle, createStudent)
// register a new warehouse
router.route("/create-warehouse").post(userControllers_1.createWarehouse);
// register a new warehouse users
router.route("/create-user").post(userControllers_1.createWarehouseusers);
// register a new admin
router.route("/createAdmin").post(userControllers_1.createAdmin);
// // // login a  school
// // router.route("/login-school").post(loginForSchool)
// // // login for student
// // router.route("/login/student").post(loginForStudent)
// // // login for teacher
// // router.route("/login/teacher").post(loginForTeacher)
// logout
router.route("/logout").get(userControllers_1.logout);
//get vendor info
router.route("/me").get(Auth_1.isAuthenticated, userControllers_1.getUserProfile);
router.route('/dashboard/summary').get(Auth_1.isAuthenticated, userControllers_1.getDashboardSummary);
//get vendor info
router.route("/allvendor").get(Auth_1.isAuthenticated, userControllers_1.getAllVendors);
//get products info
router.route("/allproducts").get(Auth_1.isAuthenticated, userControllers_1.getAllProducts);
// Route for getting all purchase orders
router.route('/purchase-orders').get(Auth_1.isAuthenticated, userControllers_1.getAllPurchaseOrders);
// Route for getting all invoices
router.route('/invoices').get(Auth_1.isAuthenticated, userControllers_1.getAllInvoices);
//create purcshase order
router.route("/purchaseorder").post(Auth_1.isAuthenticated, userControllers_1.createPurchaseOrder);
//create invoice
router.route("/createInvoice").post(Auth_1.isAuthenticated, userControllers_1.createInvoice);
router.route('/create-vehicle-type').post(Auth_1.isAuthenticated, userControllers_1.createVehicleType);
router.route('/get-all-vehicle-types').get(Auth_1.isAuthenticated, userControllers_1.getAllVehicleTypes); // Or just GET without auth if list is public
// Route to get details of a specific vehicle type
router.route('/vehicle/:vehicleTypeId').get(Auth_1.isAuthenticated, userControllers_1.getVehicleTypeDetails);
router.route('/pending/:vendorId').get(Auth_1.isAuthenticated, userControllers_1.getPendingPurchaseOrdersByVendor);
router.route('/vehicle/:vehicleTypeId/parts').put(Auth_1.isAuthenticated, userControllers_1.updateVehicleTypeParts);
router.route('/add-inwarding-entry').post(Auth_1.isAuthenticated, userControllers_1.createInwardingEntry);
router.route('/status').patch(Auth_1.isAuthenticated, userControllers_1.updateMultipleProductStatus);
router.route('/assembly').post(Auth_1.isAuthenticated, userControllers_1.assembleVehicle);
// router.route('/assemble').post(isAuthenticated, assembleVehicle);
router.route('/assembly/add-parts').patch(Auth_1.isAuthenticated, userControllers_1.addPartsToVehicle); // New route for adding parts
router.route('/assembly/awaiting-parts').get(Auth_1.isAuthenticated, userControllers_1.getAwaitingPartsVehicles);
router.route('/inventory/check-availability').post(Auth_1.isAuthenticated, userControllers_1.checkPartAvailability);
router.route('/vehicles/:vehicleId/details').get(Auth_1.isAuthenticated, userControllers_1.getVehicleDetailsWithParts);
router.route('/vehicles/status/:statusName').get(Auth_1.isAuthenticated, userControllers_1.getVehiclesByStatus);
router.route('/inventory/historical-entry').post(Auth_1.isAuthenticated, userControllers_1.createHistoricalEntry);
// Update status for multiple vehicles
router.route('/vehicles/status').patch(Auth_1.isAuthenticated, userControllers_1.updateMultipleVehicleStatus);
//vendor and product details
router.route('/vendors/:vendorId').get(Auth_1.isAuthenticated, vendorControllers_1.getVendorById);
router.route('/vendors/:vendorId').patch(Auth_1.isAuthenticated, vendorControllers_1.updateVendor); // Use PATCH for partial updates
router.route('/vendors/:vendorId/purchase-history').get(Auth_1.isAuthenticated, vendorControllers_1.getVendorPurchaseHistory);
router.route('/vendors/:vendorId/supplied-products').get(Auth_1.isAuthenticated, vendorControllers_1.getSuppliedProductsByVendor);
router.route('/vendors/:vendorId/supplied-products').put(Auth_1.isAuthenticated, vendorControllers_1.updateSuppliedProductsForVendor);
router.route('/product-types/:productTypeId').get(Auth_1.isAuthenticated, userControllers_1.getProductTypeById);
router.route('/product-types/:productTypeId').patch(Auth_1.isAuthenticated, userControllers_1.updateProductType);
router.route('/product-types/:productTypeId/suppliers').get(Auth_1.isAuthenticated, userControllers_1.findSuppliersForProductType);
// //get info
// router.route("/update-profile").put(isAuthenticated, updateProfile)
//  //upload-image
// router.route("/uploadimg").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImg)
//  //upload-image
//  router.route("/uploadimg-profile").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImgProfile)
// // upload-imageurl
// // router.route("/uploadimg").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImgurl)
exports.default = router;
