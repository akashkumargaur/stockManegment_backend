import express from 'express';
import {createZone,createRack,ProductNameController,calculateMrpReport,deleteVendor,deleteProducttype} from '../controllers/warehouseControllers';
import { authorizeWarehouseAdmin, isAuthenticated } from '../middleware/Auth';
import { uploadSingle } from '../utils/multer-config'
import { addProductType, addVendor } from '../controllers/otherControllers';


const router=express.Router();

router.use(isAuthenticated);

//create-Zone
router.route("/create-zone").post(isAuthenticated,authorizeWarehouseAdmin,createZone)

//create-Rack 
router.route("/create-rack").post(isAuthenticated,authorizeWarehouseAdmin,createRack)

//set product name
router.route("/create-productname").get(isAuthenticated,authorizeWarehouseAdmin,ProductNameController)

router.route("/mrp/calculate").post(isAuthenticated,authorizeWarehouseAdmin,calculateMrpReport)
//set product name
router.route("/create-vendor").post(isAuthenticated,authorizeWarehouseAdmin,addVendor)

router.route("/delete-vendor/:vendorId").delete(isAuthenticated,authorizeWarehouseAdmin,deleteVendor)
router.route("/delete-producttype/:productId").delete(isAuthenticated,authorizeWarehouseAdmin,deleteProducttype)
//set product name
// router.route("/create-dealer").post(isAuthenticated,addDealer)

//set product name
router.route("/create-product").post(isAuthenticated,addProductType)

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

export default router;