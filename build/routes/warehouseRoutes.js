"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const warehouseControllers_1 = require("../controllers/warehouseControllers");
const Auth_1 = require("../middleware/Auth");
const otherControllers_1 = require("../controllers/otherControllers");
const router = express_1.default.Router();
router.use(Auth_1.isAuthenticated);
//create-Zone
router.route("/create-zone").post(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.createZone);
//create-Rack 
router.route("/create-rack").post(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.createRack);
//set product name
router.route("/create-productname").get(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.ProductNameController);
router.route("/mrp/calculate").post(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.calculateMrpReport);
//set product name
router.route("/create-vendor").post(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, otherControllers_1.addVendor);
router.route("/delete-vendor/:vendorId").delete(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.deleteVendor);
router.route("/delete-producttype/:productId").delete(Auth_1.isAuthenticated, Auth_1.authorizeWarehouseAdmin, warehouseControllers_1.deleteProducttype);
//set product name
// router.route("/create-dealer").post(isAuthenticated,addDealer)
//set product name
router.route("/create-product").post(Auth_1.isAuthenticated, otherControllers_1.addProductType);
// //get Dashboard data
// router.route("/get-Dashboard").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getDashboardData)
// //get Students data
// router.route("/get-Students").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getStudentData)
// //assign-teacher-task
// router.route("/assign-teacher-task").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.assignTask)
// // get teacher
// router.route("/get-teacher").get(isAuthenticated,authorizeSchoolAdmin, getTeacher)
// // get teacher SChedule
// router.route("/get-teacher/timetable").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getTeacherTimetable)
// //chech conflict
// router.route("/checkteacher-conflicts").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.checkTeacherTimetableconflicts);
// //save timetable
// router.route("/save-teacher/timetable").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.saveTeacherTimetable)
// // get student
// router.route("/student").get(isAuthenticated,authorizeSchoolAdmin, getStudent)
// // get class
// router.route("/add-student").post(isAuthenticated,authorizeSchoolAdmin, createclas)
// //create time-table
// router.route("/create-teacher-timetable").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createTimeTable)
exports.default = router;
