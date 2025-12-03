"use strict";
// import express from 'express';
// import schoolControllers, { getStudent, getTeacher } from '../controllers/storeAndProductionControllers';
// import { authorizeSchoolAdmin, isAuthenticated } from '../middleware/Auth';
// import { get } from 'node:http';
// import { uploadSingle } from '../utils/multer-config'
// const router=express.Router();
// router.use(isAuthenticated);
// //create-Class
// router.route("/create-class").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createClass)
// //create-notice
// router.route("/create-notice").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createNotice)
// //get teacher for school
// router.route("/get-teachers").get(isAuthenticated,authorizeSchoolAdmin,schoolControllers.getAllTeachers)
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
// // // get class
// // router.route("/add-student").post(isAuthenticated,authorizeSchoolAdmin, createclas)
// // //create time-table
// // router.route("/create-teacher-timetable").post(isAuthenticated,authorizeSchoolAdmin,schoolControllers.createTimeTable)
// export default router;
