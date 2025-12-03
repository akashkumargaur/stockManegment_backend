import express from 'express';
// import teacherControllers  from '../controllers/warehouseControllers';
import { authorizeAdmin, authorizeINWARDING, isAuthenticated } from '../middleware/Auth';
import {  getInventories, getProductsByStatus } from '../controllers/inwardingControllers';
// import { uploadSingle } from '../utils/multer-config';


const router=express.Router();

router.use(isAuthenticated);

//mark-Attandance class
router.route("/get-inventory").get(isAuthenticated,getInventories)
router.route('/status/:statusName').get(isAuthenticated, getProductsByStatus);
// //create inventory
// router.route("/createinventory").post(isAuthenticated,authorizeINWARDING,createInventoryWithProducts)

// //create-announcement
// router.route("/create-announcement").post(isAuthenticated,authorizeteacher,teacherControllers.createAnnouncement)

// //assign-student-task
// router.route("/assign-student-task").post(isAuthenticated,authorizeteacher,teacherControllers.assignStudentTask)

// //create-todo
// router.route("/todos").post(isAuthenticated,authorizeteacher,teacherControllers.createTodo)

// //create-todo
// router.route("/menu").get(isAuthenticated,authorizeteacher,teacherControllers.getTeacherMenuData)

// //teacher timetable
// router.route("/menu").get(isAuthenticated,authorizeteacher,teacherControllers.getTeacherMenuData)

// //get-todo
// router.route("/todos").get(isAuthenticated,authorizeteacher,teacherControllers.getTodos)

// //get-exam
// router.route("/exam/:classId").post(isAuthenticated,authorizeteacher,teacherControllers.createExam)

// //get-exam-by-id
// router.route("/exams").get(isAuthenticated,authorizeteacher,teacherControllers.getExams)

// //update-todo
// router.route("/todos/:todoId").put(isAuthenticated,authorizeteacher,teacherControllers.updateTodoStatus)

// //get-teacher-schedule
// router.route("/teacher-schedule").get(isAuthenticated,authorizeteacher,teacherControllers.getTeacherSchedule)

// //get-class-details
// router.route("/class/:classId").get(isAuthenticated,authorizeteacher,teacherControllers.getClassDetails)

// //get-all-students
// router.route("/class/Allstudents/:classId").get(isAuthenticated,authorizeteacher,teacherControllers.getClassDetails)

// //create-assignment
// router.route("/assignments/:classId").post(isAuthenticated,authorizeteacher,teacherControllers.createAssignment)

// //get-assignments-for-class
// router.route("/assignments/:classId").get(isAuthenticated,authorizeteacher,teacherControllers.getAssignmentsForClass)

// //update-assignment-status
// router.route("/assignments/:assignmentId").put(isAuthenticated,authorizeteacher,teacherControllers.updateAssignmentStatus)

// //get-teacher-history
// router.route("/history").get(isAuthenticated,authorizeteacher,teacherControllers.getTeacherHistory)

// //upload-image
// router.route("/uploadimg").post(isAuthenticated,authorizeteacher,uploadSingle,teacherControllers.UploadImg)

// //get-teacher-past-attendance
// router.route("/past-attendance/:classId/:date").get(isAuthenticated,authorizeteacher,teacherControllers.getHistoryAttendance)

// //get-teacher-past-attendance
// router.route("/past-attendance/old/:classId/:date").get(isAuthenticated,authorizeteacher,teacherControllers.getHistoryAttendance)

// //get-student-by-id
// router.route("/student/:studentId").get(isAuthenticated,authorizeteacher,teacherControllers.getstudentById)

// //get-assignment-with-filter
// router.route("/assignments").get(isAuthenticated,authorizeteacher,teacherControllers.getAssignmentWithFilter)   
// //get-todo-with-filter
// router.route("/todos").get(isAuthenticated,authorizeteacher,teacherControllers.getTodoWithFilter)   

export default router;