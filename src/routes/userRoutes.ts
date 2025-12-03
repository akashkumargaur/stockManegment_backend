import express from 'express';
import { getVendorById, updateVendor, getVendorPurchaseHistory ,getSuppliedProductsByVendor,updateSuppliedProductsForVendor} from '../controllers/vendorControllers';
// import { createSchool, userInfo, loginForStudent, loginForTeacher, logout, createStudent, loginForSchool,createTeacher, updateProfile, createAdmin, UploadImg, UploadImgurl, UploadImgProfile } from '../controllers/userControllers';
// import { createTeacher } from '../controllers/teacherControllers'; // Import from teacherControllers
import { authorizeAdmin, authorizeWarehouseAdmin, isAuthenticated } from '../middleware/Auth';
import { uploadSingle } from '../utils/multer-config';
import {getAllInvoices, getAllPurchaseOrders, createInvoice, createAdmin,createWarehouse ,getUserProfile,logout,loginUser,createWarehouseusers,getVehicleDetailsWithParts,
     getAllVendors, getAllProducts ,createPurchaseOrder, createVehicleType, getAllVehicleTypes,
      getVehicleTypeDetails, updateVehicleTypeParts,getPendingPurchaseOrdersByVendor,createInwardingEntry,
      updateMultipleProductStatus,assembleVehicle,addPartsToVehicle,getAwaitingPartsVehicles,checkPartAvailability
      ,getVehiclesByStatus,updateMultipleVehicleStatus,getDashboardSummary,getProductTypeById,updateProductType,
      findSuppliersForProductType,createHistoricalEntry} from '../controllers/userControllers';


const router = express.Router();
// Public routes (no authentication required)
router.post("/login/admin", loginUser);
// router.post("/login/student", loginForStudent);
// router.post("/login/teacher", loginForTeacher);

// // Protected routes (authentication required)


// // register a new admin
// router.route("/createAdmin").post( createAdmin)

// router.use(isAuthenticated);

// // register a new student
// router.route("/create-student").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle, createStudent)

// register a new warehouse
router.route("/create-warehouse").post(createWarehouse)

// register a new warehouse users
router.route("/create-user").post(createWarehouseusers)

// register a new admin
router.route("/createAdmin").post(  createAdmin)

// // // login a  school
// // router.route("/login-school").post(loginForSchool)

// // // login for student
// // router.route("/login/student").post(loginForStudent)

// // // login for teacher
// // router.route("/login/teacher").post(loginForTeacher)

// logout
router.route("/logout").get(logout)

//get vendor info
router.route("/me").get(isAuthenticated, getUserProfile)

router.route('/dashboard/summary').get(isAuthenticated, getDashboardSummary);

//get vendor info
router.route("/allvendor").get(isAuthenticated, getAllVendors)

//get products info
router.route("/allproducts").get(isAuthenticated, getAllProducts)

// Route for getting all purchase orders
router.route('/purchase-orders').get(isAuthenticated, getAllPurchaseOrders);

// Route for getting all invoices
router.route('/invoices').get(isAuthenticated, getAllInvoices);



//create purcshase order
router.route("/purchaseorder").post(isAuthenticated, createPurchaseOrder)

//create invoice
router.route("/createInvoice").post(isAuthenticated, createInvoice)

router.route('/create-vehicle-type').post(isAuthenticated, createVehicleType);

router.route('/get-all-vehicle-types').get(isAuthenticated, getAllVehicleTypes); // Or just GET without auth if list is public

// Route to get details of a specific vehicle type
router.route('/vehicle/:vehicleTypeId').get(isAuthenticated, getVehicleTypeDetails);

router.route('/pending/:vendorId').get(isAuthenticated, getPendingPurchaseOrdersByVendor);

router.route('/vehicle/:vehicleTypeId/parts').put(isAuthenticated, updateVehicleTypeParts);

router.route('/add-inwarding-entry').post(isAuthenticated, createInwardingEntry);

router.route('/status').patch(isAuthenticated, updateMultipleProductStatus);

router.route('/assembly').post(isAuthenticated, assembleVehicle);

// router.route('/assemble').post(isAuthenticated, assembleVehicle);
router.route('/assembly/add-parts').patch(isAuthenticated, addPartsToVehicle); // New route for adding parts
router.route('/assembly/awaiting-parts').get(isAuthenticated, getAwaitingPartsVehicles);
router.route('/inventory/check-availability').post(isAuthenticated, checkPartAvailability);
router.route('/vehicles/:vehicleId/details').get(isAuthenticated, getVehicleDetailsWithParts);
router.route('/vehicles/status/:statusName').get(isAuthenticated, getVehiclesByStatus);

router.route('/inventory/historical-entry').post(isAuthenticated, createHistoricalEntry);
// Update status for multiple vehicles
router.route('/vehicles/status').patch(isAuthenticated, updateMultipleVehicleStatus);

//vendor and product details
router.route('/vendors/:vendorId').get(isAuthenticated, getVendorById);
router.route('/vendors/:vendorId').patch(isAuthenticated, updateVendor); // Use PATCH for partial updates
router.route('/vendors/:vendorId/purchase-history').get(isAuthenticated, getVendorPurchaseHistory);
router.route('/vendors/:vendorId/supplied-products').get(isAuthenticated, getSuppliedProductsByVendor);
router.route('/vendors/:vendorId/supplied-products').put(isAuthenticated, updateSuppliedProductsForVendor);


router.route('/product-types/:productTypeId').get(isAuthenticated, getProductTypeById);
router.route('/product-types/:productTypeId').patch(isAuthenticated, updateProductType);
router.route('/product-types/:productTypeId/suppliers').get(isAuthenticated, findSuppliersForProductType);
// //get info
// router.route("/update-profile").put(isAuthenticated, updateProfile)

//  //upload-image
// router.route("/uploadimg").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImg)

//  //upload-image
//  router.route("/uploadimg-profile").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImgProfile)

// // upload-imageurl
// // router.route("/uploadimg").post(isAuthenticated,authorizeSchoolAdmin,uploadSingle,UploadImgurl)

export default router;