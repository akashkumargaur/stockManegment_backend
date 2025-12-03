import express from 'express';
// import  { getStudent, getTeacher } from '../controllers/storeAndProductionControllers';
import { authorizeAdmin, isAuthenticated } from '../middleware/Auth';
import  {getAllWarehouses,getAllUsers,createUser,updateUserPassword} from '../controllers/adminControllers';


const router=express.Router();

router.use(isAuthenticated);

// Warehouse Routes
router.get('/warehouses', getAllWarehouses);
// Add POST, PUT, DELETE for warehouses if admin needs them

// User Routes
router.get('/get-users/:role', getAllUsers);
router.post('/users', createUser);
router.put('/users/:userId', updateUserPassword);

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

export default router;