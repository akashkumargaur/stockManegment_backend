"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// import  { getStudent, getTeacher } from '../controllers/storeAndProductionControllers';
const Auth_1 = require("../middleware/Auth");
const adminControllers_1 = require("../controllers/adminControllers");
const router = express_1.default.Router();
router.use(Auth_1.isAuthenticated);
// Warehouse Routes
router.get('/warehouses', adminControllers_1.getAllWarehouses);
// Add POST, PUT, DELETE for warehouses if admin needs them
// User Routes
router.get('/get-users/:role', adminControllers_1.getAllUsers);
router.post('/users', adminControllers_1.createUser);
router.put('/users/:userId', adminControllers_1.updateUserPassword);
// //admin-excel-import
// router.route("/create-school-excel").post(isAuthenticated,authorizeAdmin,adminControllers.excelSchoolData)
// // get school
// router.route("/get-school").get(isAuthenticated,adminControllers.getSchool)
// // delete school
// router.route("/delete-school").delete(adminControllers.DeleteSchool)
// // //create-notice
// // router.route("/create-notice").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createNotice)
// // //get teacher for school
// // router.route("/get-teachers").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getAllTeachers)
// // //get Dashboard data
// // router.route("/get-Dashboard").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getDashboardData)
// // //get Students data
// // router.route("/get-Students").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getStudentData)
// // //assign-teacher-task
// // router.route("/assign-teacher-task").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.assignTask)
// // get teacher
// router.route("/get-schools").get(isAuthenticated,authorizeAdmin, getAllSchools)
// // get student
// // router.route("/get-student").get(isAuthenticated,authorizeSchoolAdmin, getStudent)
// // // get class
// // router.route("/add-student").post(isAuthenticated,authorizeSchoolAdmin, createclas)
// // //create time-table
// // router.route("/create-teacher-timetable").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createTimeTable)
exports.default = router;
