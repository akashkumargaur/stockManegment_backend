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
exports.getStudent = exports.getTeacher = exports.getAllTeachers = exports.getClassData = exports.getStudentData = exports.getAttendanceData = exports.getDashboardData = void 0;
const catchAsyncError_1 = require("../middleware/catchAsyncError");
const db_1 = require("../lib/db");
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
//create class
const createClass = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const schoolId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.school) === null || _b === void 0 ? void 0 : _b.id;
        if (!schoolId) {
            return next(new errorHandler_1.default("School ID not found", 400));
        }
        const { className, section } = req.body;
        const attendanceType = ((_d = (_c = req.user) === null || _c === void 0 ? void 0 : _c.school) === null || _d === void 0 ? void 0 : _d.periodAttendance) ? 'DAY_WISE' : 'PERIOD_WISE';
        // console.log(req.body);
        if (!className || !section) {
            return next(new errorHandler_1.default("Class name and section are required", 400));
        }
        // Convert section to number
        // console.log(attendanceType);
        const existingClass = yield getUniqueClass(className, section, schoolId);
        if (existingClass) {
            return next(new errorHandler_1.default("Class already exists", 409)); // Changed to 409 Conflict
        }
        const newClass = yield db_1.prismaClient.class.create({
            data: {
                className,
                section,
                schoolId,
                attendanceType,
            }
        });
        console.log(newClass);
        return res.status(201).json({
            success: true,
            message: "Class created successfully",
            data: newClass
        });
    }
    catch (error) {
        console.error("Error creating class:", error);
        return next(new errorHandler_1.default("Internal server error", 500)); // Changed to 500 for server errors
    }
}));
//create notice
const createNotice = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const school_Id = (_a = req.user) === null || _a === void 0 ? void 0 : _a.school[0].id;
    if (!school_Id) {
        return next(new errorHandler_1.default("something went wrong", 400));
    }
    const { title, targetAudience, content, image, expiryDate } = req.body;
    if (!title || !targetAudience || !content || !expiryDate) {
        return next(new errorHandler_1.default("title or className or content is required", 400));
    }
    if (targetAudience !== "STUDENTS" && targetAudience !== "TEACHERS" && targetAudience !== "BOTH") {
        return next(new errorHandler_1.default("wrong status type", 400));
    }
    const formattedExpiryDate = new Date(expiryDate).toISOString();
    try {
        const newAnnouncement = yield db_1.prismaClient.notice.create({
            data: {
                title,
                targetAudience,
                content,
                image,
                expiryDate: formattedExpiryDate,
                schoolId: school_Id,
            }
        });
        res.status(201).json({ message: "Notice created successfully", newAnnouncement });
    }
    catch (error) {
        return next(new errorHandler_1.default("something went wrong while creating notice", 400));
    }
}));
//assign teacher task:ToDo
const assignTask = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const school_Id = (_a = req.user) === null || _a === void 0 ? void 0 : _a.school[0].id;
    if (!school_Id) {
        return next(new errorHandler_1.default("something went wrong", 400));
    }
    const { title, description, dueDate, priority, status, assignedTo, assignedByName } = req.body;
    if (!title || !description || !dueDate || !priority || !status || !assignedTo || !assignedByName) {
        return next(new errorHandler_1.default("fill the required fields ", 400));
    }
    if (priority !== "LOW" && priority !== "MEDIUM" && priority !== "HIGH") {
        return next(new errorHandler_1.default("wrong entry type", 400));
    }
    if (status !== "PENDING" && status !== "COMPLETED" && status !== "OVERDUE") {
        return next(new errorHandler_1.default("wrong status type", 400));
    }
    const formattedDueDate = new Date(dueDate).toISOString();
    try {
        const newAnnouncement = yield db_1.prismaClient.task.create({
            data: {
                title,
                description,
                lastUpdatedDate: new Date(),
                priority,
                status,
                assignedToId: assignedTo,
                assignedById: school_Id,
                assignedByName,
                dueDate: formattedDueDate,
                schoolId: school_Id,
            }
        });
        res.status(201).json({ message: "Notice created successfully", newAnnouncement });
    }
    catch (error) {
        console.log(error);
        return next(new errorHandler_1.default("something went wrong while creating notice", 400));
    }
}));
// Get all dashboard data for a school
const getDashboardData = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const schoolId = req.user.school.id;
        // console.log(schoolId);
        if (schoolId === null) {
            return next(new errorHandler_1.default("School ID is required", 400));
        }
        // Get total counts
        const [studentsCount, teachersCount, classesCount] = yield Promise.all([
            db_1.prismaClient.student.count({ where: { schoolId } }),
            db_1.prismaClient.teacher.count({ where: { schoolId } }),
            db_1.prismaClient.class.count({ where: { schoolId } })
        ]);
        // Get class-wise performance (using your existing data structure)
        const classPerformance = yield getClassPerformance(schoolId);
        // Get attendance data
        // const today = new Date();
        // today.setHours(0, 0, 0, 0);
        // const todayAttendance = await prismaClient.attendanceday.groupBy({
        //     by: ['status'],
        //     where: {
        //         schoolId,
        //         date: {
        //             gte: today,
        //             lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        //         }
        //     },
        //     _count: true
        // });
        // Get overall attendance data - aggregated
        const overallAttendance = yield db_1.prismaClient.attendanceday.groupBy({
            by: ['status'],
            where: {
                schoolId,
                // You can optionally add a date range if needed
                // date: {
                //     gte: new Date(new Date().getFullYear(), 0, 1) // Since start of year
                // }
            },
            _count: true
        });
        let presentCount = 0;
        let absentCount = 0;
        overallAttendance.forEach((record) => {
            if (record.status === 'PRESENT')
                presentCount = record._count;
            if (record.status === 'ABSENT')
                absentCount = record._count;
        });
        // Get top performers
        const toppers = yield db_1.prismaClient.student.findMany({
            where: { schoolId },
            select: {
                firstName: true,
                lastName: true,
                profileImage: true,
                class: {
                    select: {
                        className: true
                    }
                }
            },
            take: 4,
            orderBy: {
                updatedAt: 'desc' // You might want to change this based on your ranking criteria
            }
        });
        // Get upcoming activities
        const upcomingActivities = yield Promise.all([
            // Get Tasks
            db_1.prismaClient.todo.findMany({
                where: {
                    schoolId,
                    dueDate: { gte: new Date() }
                },
                take: 2,
                orderBy: { dueDate: 'asc' }
            }),
            // Get Exams
            db_1.prismaClient.exam.findMany({
                where: {
                    schoolId,
                    date: { gte: new Date() }
                },
                take: 2,
                orderBy: { date: 'asc' }
            }),
            // Get Assignments
            db_1.prismaClient.assignment.findMany({
                where: {
                    schoolId,
                    dueDate: { gte: new Date() }
                },
                take: 1,
                orderBy: { dueDate: 'asc' }
            })
        ]);
        // Format response data
        const formattedToppers = toppers.map((student) => {
            var _a;
            return ({
                name: `${student.firstName} ${student.lastName || ''}`.trim(),
                class: `Class ${((_a = student.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                photoUrl: student.profileImage || '/path/to/default-photo.jpg'
            });
        });
        const formattedActivities = [
            ...upcomingActivities[0].map((task) => ({
                date: new Date(task.dueDate).getDate().toString(),
                title: task.title,
                time: `${new Date(task.dueDate).getHours()}:${new Date(task.dueDate).getMinutes()}`,
                status: 'Due soon'
            })),
            ...upcomingActivities[1].map((exam) => ({
                date: new Date(exam.date).getDate().toString(),
                title: exam.title,
                time: `${new Date(exam.date).getHours()}:${new Date(exam.date).getMinutes()}`,
                status: 'Upcoming'
            })),
            ...upcomingActivities[2].map((assignment) => ({
                date: new Date(assignment.dueDate).getDate().toString(),
                title: assignment.title,
                time: `${new Date(assignment.dueDate).getHours()}:${new Date(assignment.dueDate).getMinutes()}`,
                status: 'Upcoming'
            }))
        ].sort((a, b) => parseInt(a.date) - parseInt(b.date));
        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents: studentsCount,
                    totalTeachers: teachersCount,
                    totalClasses: classesCount
                },
                classPerformance,
                attendance: {
                    labels: ['Present', 'Absent'],
                    datasets: [{
                            data: [presentCount, absentCount],
                            backgroundColor: ['#FF8000', '#FFE7CD']
                        }]
                },
                toppers: formattedToppers,
                upcomingActivities: formattedActivities,
                presentCount: presentCount,
                absentCount: absentCount
            },
            message: "Dashboard data fetched successfully"
        });
    }
    catch (error) {
        console.error(error);
        return next(new errorHandler_1.default("Something went wrong", 500));
    }
});
exports.getDashboardData = getDashboardData;
// Get attendance data only
const getAttendanceData = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { schoolId } = req.user.school.id;
        const { date } = req.query;
        if (!schoolId) {
            return next(new errorHandler_1.default("School ID is required", 400));
        }
        const queryDate = date ? new Date(date.toString()) : new Date();
        queryDate.setHours(0, 0, 0, 0);
        const attendance = yield db_1.prismaClient.attendanceday.groupBy({
            by: ['status'],
            where: {
                schoolId,
                date: {
                    gte: queryDate,
                    lt: new Date(queryDate.getTime() + 24 * 60 * 60 * 1000)
                }
            },
            _count: true
        });
        let presentCount = 0;
        let absentCount = 0;
        attendance.forEach((record) => {
            if (record.status === 'PRESENT')
                presentCount = record._count;
            if (record.status === 'ABSENT')
                absentCount = record._count;
        });
        res.status(200).json({
            success: true,
            data: {
                labels: ['Present', 'Absent'],
                datasets: [{
                        data: [presentCount, absentCount],
                        backgroundColor: ['rgba(255, 159, 64, 0.8)', 'rgba(255, 159, 64, 0.2)']
                    }]
            },
            message: "Attendance data fetched successfully"
        });
    }
    catch (error) {
        console.error(error);
        return next(new errorHandler_1.default("Something went wrong", 500));
    }
});
exports.getAttendanceData = getAttendanceData;
// Get all student data
// export const getStudentData = async (req: Request, res: Response,next: any) => {
//     try {
//         const  schoolId  = req.user.school.id;
//         // const classId = req.query;
//         const {classId, search, page = 1, limit = 10 } = req.query;
//         // console.log("req",req.query);
//         // console.log(schoolId,classId,"1");
//         if (schoolId===null) {
//             return next(new ErrorHandler("School ID is required", 400));
//         }
//         if (req.query===null) {
//             return next(new ErrorHandler("something went wrong", 400));
//         }
//         const skip = (Number(page) - 1) * Number(limit);
//         const classes = await prismaClient.class.findMany({
//             where: { schoolId },
//             select: {
//                 className: true,
//                 section: true,
//                 id:true,
//             },
//             orderBy: {
//                 className: 'asc'
//             }
//         });
//         // Get total counts
//         if(classId === null ||classId===undefined||classId==="null"){
//             const [studentsCount] = await Promise.all([
//                 prismaClient.student.count({ where: { schoolId} }),
//             ]);
//             // Get students
//             // console.log(
//         const students = await prismaClient.student.findMany({
//             where: { schoolId },
//             include: {
//                 user: {
//                     select: {
//                         contactNumber: true,
//                         email: true,
//                         userid:true,
//                         profileImage:true
//                     }
//                 },
//                 class: {
//                     select: {
//                         className: true,
//                         section: true
//                     }
//                 }
//             },
//             skip,
//                 take: Number(limit),
//                 orderBy: {
//                     firstName: 'asc'
//                 }
//         });
//         // console.log(students);
//         // Get top performers
//         const toppers = await prismaClient.student.findMany({
//             where: { schoolId },
//             select: {
//                 firstName: true,
//                 lastName: true,
//                 profileImage: true,
//                 class: {
//                     select: {
//                         className: true
//                     }
//                 }
//             },
//             take: 3,
//             orderBy: {
//                 updatedAt: 'desc' // You might want to change this based on your ranking criteria
//             }
//         });
//          // Format response data
//          const formattedToppers = toppers.map((student: TopperStudent): FormattedTopper => ({
//             name: `${student.firstName} ${student.lastName || ''}`.trim(),
//             class: `Class ${student.class?.className || ''}`,
//             photoUrl: student.profileImage || '/path/to/default-photo.jpg'
//         }));
//         res.status(200).json({
//             success: true,
//             data: {
//                 stats: {
//                     totalStudents: studentsCount,
//                 },
//                 toppers: formattedToppers,
//                 students: students,
//                 classes:classes,
//                 pagination: {
//                     total: studentsCount,
//                     pages: Math.ceil(studentsCount / Number(limit)),
//                     page: Number(page),
//                     limit: Number(limit)
//                 }
//             },
//             message: "Students data fetched successfully"
//         });
//         }else{
//             const classIdString = Array.isArray(classId) ? classId[0] : classId; // Ensure classId is a string
//             const [studentsCount] = await Promise.all([
//                 prismaClient.student.count({ where: { schoolId, classId: classIdString } }), // Use classIdString
//             ]);
//             // Get students
//         const students = await prismaClient.student.findMany({
//             where: { schoolId ,classId: classIdString},
//             include: {
//                 user: {
//                     select: {
//                         contactNumber: true,
//                         email: true,
//                         userid:true,
//                         profileImage:true
//                     }
//                 },
//                 class: {
//                     select: {
//                         className: true,
//                         section: true
//                     }
//                 }
//             },
//             skip,
//                 take: Number(limit),
//                 orderBy: {
//                     firstName: 'asc'
//                 }
//         });
//         // Get top performers
//         const toppers = await prismaClient.student.findMany({
//             where: { schoolId ,classId: classIdString},
//             select: {
//                 firstName: true,
//                 lastName: true,
//                 profileImage: true,
//                 class: {
//                     select: {
//                         className: true
//                     }
//                 }
//             },
//             take: 3,
//             orderBy: {
//                 updatedAt: 'desc' // You might want to change this based on your ranking criteria
//             }
//         });
//          // Format response data
//          const formattedToppers = toppers.map((student:any) => ({
//             name: `${student.firstName} ${student.lastName || ''}`.trim(),
//             class: `Class ${student.class?.className || ''}`,
//             photoUrl: student.profileImage || '/path/to/default-photo.jpg'
//         }));
//         res.status(200).json({
//             success: true,
//             data: {
//                 stats: {
//                     totalStudents: studentsCount,
//                 },
//                 toppers: formattedToppers,
//                 students: students,
//                 classes:classes,
//                 pagination: {
//                     total: studentsCount,
//                     pages: Math.ceil(studentsCount / Number(limit)),
//                     page: Number(page),
//                     limit: Number(limit)
//                 }
//             },
//             message: "Students data fetched successfully"
//         });
//         }
//     } catch (error) {
//         console.error(error);
//         return next(new ErrorHandler("Something went wrong", 500));
//     }
// };
const getStudentData = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const schoolId = req.user.school.id;
        const { classId, search, page = 1, limit = 10 } = req.query;
        if (schoolId === null) {
            return next(new errorHandler_1.default("School ID is required", 400));
        }
        if (req.query === null) {
            return next(new errorHandler_1.default("something went wrong", 400));
        }
        const skip = (Number(page) - 1) * Number(limit);
        // Create a type-safe where clause for students
        const whereClause = Object.assign(Object.assign({ schoolId }, (classId ? { classId: String(classId) } : {})), (search
            ? {
                OR: [
                    { firstName: { contains: String(search), mode: 'insensitive' } },
                    { lastName: { contains: String(search), mode: 'insensitive' } },
                    {
                        user: {
                            OR: [
                                { email: { contains: String(search), mode: 'insensitive' } },
                                { contactNumber: { contains: String(search), mode: 'insensitive' } }
                            ]
                        }
                    },
                    {
                        class: {
                            OR: [
                                { className: { contains: String(search), mode: 'insensitive' } },
                            ]
                        }
                    }
                ]
            }
            : {}));
        const classes = yield db_1.prismaClient.class.findMany({
            where: { schoolId },
            select: {
                className: true,
                section: true,
                id: true,
            },
            orderBy: {
                className: 'asc'
            }
        });
        // Get total count based on the where clause
        const studentsCount = yield db_1.prismaClient.student.count({
            where: whereClause
        });
        // Get students with the same where clause
        const students = yield db_1.prismaClient.student.findMany({
            where: whereClause,
            include: {
                user: {
                    select: {
                        contactNumber: true,
                        email: true,
                        userid: true,
                        profileImage: true
                    }
                },
                class: {
                    select: {
                        className: true,
                        section: true
                    }
                }
            },
            skip,
            take: Number(limit),
            orderBy: {
                firstName: 'asc'
            }
        });
        // Get top performers based on the same where clause
        const toppers = yield db_1.prismaClient.student.findMany({
            where: whereClause,
            select: {
                firstName: true,
                lastName: true,
                profileImage: true,
                class: {
                    select: {
                        className: true
                    }
                }
            },
            take: 3,
            orderBy: {
                updatedAt: 'desc'
            }
        });
        // Format response data
        const formattedToppers = toppers.map((student) => {
            var _a;
            return ({
                name: `${student.firstName} ${student.lastName || ''}`.trim(),
                class: `Class ${((_a = student.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                photoUrl: student.profileImage || '/path/to/default-photo.jpg'
            });
        });
        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents: studentsCount,
                },
                toppers: formattedToppers,
                students: students,
                classes: classes,
                pagination: {
                    total: studentsCount,
                    pages: Math.ceil(studentsCount / Number(limit)),
                    page: Number(page),
                    limit: Number(limit)
                }
            },
            message: "Students data fetched successfully"
        });
    }
    catch (error) {
        console.error(error);
        return next(new errorHandler_1.default("Something went wrong", 500));
    }
});
exports.getStudentData = getStudentData;
//Get class timetable
const getClassTimetable = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // const teacherId = req.user?.teacher.id;
    const schoolId = req.user.school.id;
    const { classId } = req.params;
    if (!schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    if (schoolId === null) {
        return next(new errorHandler_1.default("School ID is required", 400));
    }
    try {
        const timetable = yield db_1.prismaClient.timetable.findMany({
            where: {
                classId: classId
            },
            include: {
                teacher: {
                    select: {
                        firstName: true,
                        lastName: true,
                        subject: true
                    }
                }
            },
            orderBy: [
                { dayOfWeek: 'asc' },
                { period: 'asc' }
            ]
        });
        res.status(200).json({
            success: true,
            message: "class timetable fetched successfully",
            timetable: timetable
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher schedule", 500));
    }
}));
//Get teacher timetable
const getTeacherTimetable = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // const teacherId = req.user?.teacher.id;
    const schoolId = req.user.school.id;
    const id = req.query.teacher_Id;
    // console.log(req.query.teacher_Id);
    if (!schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    if (schoolId === null) {
        return next(new errorHandler_1.default("School ID is required", 400));
    }
    try {
        const timetable = yield db_1.prismaClient.timetable.findMany({
            where: {
                teacherId: Array.isArray(id) ? id[0] : id // Ensure id is a string
            },
            include: {
                class: true
            },
            orderBy: [
                { dayOfWeek: 'asc' },
                { period: 'asc' }
            ]
        });
        res.status(200).json({
            success: true,
            message: "Teacher timetable fetched successfully",
            timetable: timetable
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher schedule", 500));
    }
}));
//Get save timetable -Save or update timetable
const saveTeacherTimetable = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // const teacherId = req.user?.teacher.id;
    const schoolId = req.user.school.id;
    const { teacherId, timetable } = req.body;
    console.log(req.body);
    if (!schoolId || !teacherId || !timetable) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    if (schoolId === null) {
        return next(new errorHandler_1.default("School ID is required", 400));
    }
    try {
        // Start transaction
        yield db_1.prismaClient.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            // Delete existing timetable entries for the teacher
            yield tx.timetable.deleteMany({
                where: {
                    teacherId: teacherId
                }
            });
            // Create new timetable entries
            const createPromises = timetable.map((slot) => tx.timetable.create({
                data: {
                    teacherId: teacherId,
                    classId: slot.classId,
                    dayOfWeek: slot.dayOfWeek,
                    period: slot.period,
                    subject: slot.subject,
                    startTime: new Date(`1970-01-01T${slot.startTime}:00`),
                    endTime: new Date(`1970-01-01T${slot.endTime}:00`),
                    schoolId: schoolId
                }
            }));
            yield Promise.all(createPromises);
        }));
        res.status(200).json({
            success: true,
            message: "Teacher timetable updated successfully",
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher schedule", 500));
    }
}));
//Get teacher timetable
const checkTeacherTimetableconflicts = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // const teacherId = req.user?.teacher.id;
    const schoolId = req.user.school.id;
    const { teacherId, classId, dayOfWeek, period, startTime, endTime } = req.body;
    if (!schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    if (schoolId === null) {
        return next(new errorHandler_1.default("School ID is required", 400));
    }
    try {
        // Check for teacher conflicts
        const teacherConflicts = yield db_1.prismaClient.timetable.findMany({
            where: {
                teacherId: teacherId,
                dayOfWeek: dayOfWeek,
                period: period,
                NOT: {
                    classId: classId // Exclude current class
                }
            }
        });
        // Check for class conflicts
        const classConflicts = yield db_1.prismaClient.timetable.findMany({
            where: {
                classId: classId,
                dayOfWeek: dayOfWeek,
                period: period,
                NOT: {
                    teacherId: teacherId // Exclude current teacher
                }
            }
        });
        if (teacherConflicts.length > 0 || classConflicts.length > 0) {
            return res.status(409).json({
                hasConflicts: true,
                teacherConflicts,
                classConflicts
            });
        }
        res.status(200).json({
            success: true,
            message: "Teacher timetable confliction checked successfully",
            hasConflicts: false
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher schedule", 500));
    }
}));
//get class page data
const getClassData = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const schoolId = req.user.school.id;
        // const classId = req.query;
        const { classId, search, page = 1, limit = 10 } = req.query;
        // console.log("req",req.query);
        // console.log(schoolId,classId,"1");
        if (schoolId === null) {
            return next(new errorHandler_1.default("School ID is required", 400));
        }
        if (req.query === null) {
            return next(new errorHandler_1.default("something went wrong", 400));
        }
        const skip = (Number(page) - 1) * Number(limit);
        const classes = yield db_1.prismaClient.class.findMany({
            where: { schoolId },
            select: {
                className: true,
                section: true,
                id: true,
            },
            orderBy: {
                className: 'asc'
            }
        });
        // Get total counts
        if (classId === null || classId === undefined || classId === "null") {
            const [studentsCount] = yield Promise.all([
                db_1.prismaClient.student.count({ where: { schoolId } }),
            ]);
            // Get students
            // console.log(
            const students = yield db_1.prismaClient.student.findMany({
                where: { schoolId },
                include: {
                    user: {
                        select: {
                            contactNumber: true,
                            email: true,
                            userid: true,
                            profileImage: true
                        }
                    },
                    class: {
                        select: {
                            className: true,
                            section: true
                        }
                    }
                },
                skip,
                take: Number(limit),
                orderBy: {
                    firstName: 'asc'
                }
            });
            // console.log(students);
            // Get top performers
            const toppers = yield db_1.prismaClient.student.findMany({
                where: { schoolId },
                select: {
                    firstName: true,
                    lastName: true,
                    profileImage: true,
                    class: {
                        select: {
                            className: true
                        }
                    }
                },
                take: 3,
                orderBy: {
                    updatedAt: 'desc' // You might want to change this based on your ranking criteria
                }
            });
            // Format response data
            const formattedToppers = toppers.map((student) => {
                var _a;
                return ({
                    name: `${student.firstName} ${student.lastName || ''}`.trim(),
                    class: `Class ${((_a = student.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                    photoUrl: student.profileImage || '/path/to/default-photo.jpg'
                });
            });
            res.status(200).json({
                success: true,
                data: {
                    stats: {
                        totalStudents: studentsCount,
                    },
                    toppers: formattedToppers,
                    students: students,
                    classes: classes,
                    pagination: {
                        total: studentsCount,
                        pages: Math.ceil(studentsCount / Number(limit)),
                        page: Number(page),
                        limit: Number(limit)
                    }
                },
                message: "Students data fetched successfully"
            });
        }
        else {
            const classIdString = Array.isArray(classId) ? classId[0] : classId; // Ensure classId is a string
            const [studentsCount] = yield Promise.all([
                db_1.prismaClient.student.count({ where: { schoolId, classId: classIdString } }), // Use classIdString
            ]);
            // Get students
            const students = yield db_1.prismaClient.student.findMany({
                where: { schoolId, classId: classIdString },
                include: {
                    user: {
                        select: {
                            contactNumber: true,
                            email: true,
                            userid: true,
                            profileImage: true
                        }
                    },
                    class: {
                        select: {
                            className: true,
                            section: true
                        }
                    }
                },
                skip,
                take: Number(limit),
                orderBy: {
                    firstName: 'asc'
                }
            });
            // Get top performers
            const toppers = yield db_1.prismaClient.student.findMany({
                where: { schoolId, classId: classIdString },
                select: {
                    firstName: true,
                    lastName: true,
                    profileImage: true,
                    class: {
                        select: {
                            className: true
                        }
                    }
                },
                take: 3,
                orderBy: {
                    updatedAt: 'desc' // You might want to change this based on your ranking criteria
                }
            });
            // Format response data
            const formattedToppers = toppers.map((student) => {
                var _a;
                return ({
                    name: `${student.firstName} ${student.lastName || ''}`.trim(),
                    class: `Class ${((_a = student.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                    photoUrl: student.profileImage || '/path/to/default-photo.jpg'
                });
            });
            // Get overall attendance data - aggregated
            const overallAttendance = yield db_1.prismaClient.attendanceday.groupBy({
                by: ['status'],
                where: {
                    schoolId,
                    // You can optionally add a date range if needed
                    // date: {
                    //     gte: new Date(new Date().getFullYear(), 0, 1) // Since start of year
                    // }
                },
                _count: true
            });
            let presentCount = 0;
            let absentCount = 0;
            overallAttendance.forEach((record) => {
                if (record.status === 'PRESENT')
                    presentCount = record._count;
                if (record.status === 'ABSENT')
                    absentCount = record._count;
            });
            res.status(200).json({
                success: true,
                data: {
                    stats: {
                        totalStudents: studentsCount,
                    },
                    toppers: formattedToppers,
                    students: students,
                    classes: classes,
                    attendance: {
                        labels: ['Present', 'Absent'],
                        datasets: [{
                                data: [presentCount, absentCount],
                                backgroundColor: ['#FF8000', '#FFE7CD']
                            }]
                    },
                    pagination: {
                        total: studentsCount,
                        pages: Math.ceil(studentsCount / Number(limit)),
                        page: Number(page),
                        limit: Number(limit)
                    }
                },
                message: "Students data fetched successfully"
            });
        }
    }
    catch (error) {
        console.error(error);
        return next(new errorHandler_1.default("Something went wrong", 500));
    }
});
exports.getClassData = getClassData;
// Get all teachers for a school
// export const getAllTeachers=async (req: Request, res: Response, next: any)=> {
//     try {
//         const  schoolId  = req.user.school.id;
//         const { search, page = 1, limit = 10 } = req.query;
//         console.log(search);
//         const skip = (Number(page) - 1) * Number(limit);
//         const whereClause = {
//             schoolId,
//             ...(search ? {
//                 OR: [
//                     { firstName: { contains: String(search), mode: 'insensitive' } },
//                     { lastName: { contains: String(search), mode: 'insensitive' } },
//                     { subject: { contains: String(search), mode: 'insensitive' } }
//                 ]
//             } : {})
//         };
//         const [teachers, totalCount] = await Promise.all([
//             prismaClient.teacher.findMany({
//                 where: whereClause,
//                 include: {
//                     user: {
//                         select: {
//                             email: true,
//                             contactNumber: true,
//                             userid:true,
//                             profileImage:true
//                         }
//                     },
//                     classes: {
//                         select: {
//                             className: true,
//                             section: true
//                         }
//                     }
//                 },
//                 skip,
//                 take: Number(limit),
//                 orderBy: {
//                     firstName: 'asc'
//                 }
//             }),
//             prismaClient.teacher.count({ where: {schoolId} })
//         ]);
//         return res.status(200).json({
//             success: true,
//             data: {
//                 teachers,
//                 pagination: {
//                     total: totalCount,
//                     pages: Math.ceil(totalCount / Number(limit)),
//                     page: Number(page),
//                     limit: Number(limit)
//                 }
//             }
//         });
//     } catch (error) {
//         // console.log(req.user.school.id);
//         return next(new ErrorHandler('Error fetching teachers', 500));
//     }
// };
const getAllTeachers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const schoolId = req.user.school.id;
        const { search, page = 1, limit = 10 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);
        // Create a type-safe where clause
        const whereClause = Object.assign({ schoolId }, (search
            ? {
                OR: [
                    { firstName: { contains: String(search), mode: 'insensitive' } },
                    { lastName: { contains: String(search), mode: 'insensitive' } },
                    { subject: { contains: String(search), mode: 'insensitive' } },
                    {
                        user: {
                            OR: [
                                { email: { contains: String(search), mode: 'insensitive' } },
                                { contactNumber: { contains: String(search), mode: 'insensitive' } }
                            ]
                        }
                    },
                    {
                        classes: {
                            some: {
                                OR: [
                                    { className: { contains: String(search), mode: 'insensitive' } },
                                ]
                            }
                        }
                    }
                ]
            }
            : {}));
        const [teachers, totalCount] = yield Promise.all([
            db_1.prismaClient.teacher.findMany({
                where: whereClause,
                include: {
                    user: {
                        select: {
                            email: true,
                            contactNumber: true,
                            userid: true,
                            profileImage: true
                        }
                    },
                    classes: {
                        select: {
                            className: true,
                            section: true
                        }
                    }
                },
                skip,
                take: Number(limit),
                orderBy: {
                    firstName: 'asc'
                }
            }),
            db_1.prismaClient.teacher.count({ where: whereClause })
        ]);
        return res.status(200).json({
            success: true,
            data: {
                teachers,
                pagination: {
                    total: totalCount,
                    pages: Math.ceil(totalCount / Number(limit)),
                    page: Number(page),
                    limit: Number(limit)
                }
            }
        });
    }
    catch (error) {
        console.error('Error fetching teachers:', error);
        return next(new errorHandler_1.default('Error fetching teachers', 500));
    }
});
exports.getAllTeachers = getAllTeachers;
//get unique teacher
const getTeacher = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { schoolId } = req.user.school.id;
        const { id } = req.query;
        console.log(req.query);
        if (id === null || id === undefined) {
            return next(new errorHandler_1.default("something went wrong", 400));
        }
        const teacher = yield Promise.all([
            db_1.prismaClient.teacher.findFirst({
                where: { id: id === null || id === void 0 ? void 0 : id.toString() },
                include: {
                    user: {
                        select: {
                            email: true,
                            contactNumber: true,
                            userid: true,
                            profileImage: true
                        }
                    },
                },
            }),
        ]);
        return res.status(200).json({
            success: true,
            message: "Teacher fetched successfully",
            data: {
                teacher,
            }
        });
    }
    catch (error) {
        // console.log(req.user.school.id);
        return next(new errorHandler_1.default('Error fetching teacher', 500));
    }
});
exports.getTeacher = getTeacher;
//get unique student
const getStudent = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // const { schoolId } = req.user.school.id;
        const { id } = req.query;
        const student = yield Promise.all([
            db_1.prismaClient.student.findFirst({
                where: {
                    id: id === null || id === void 0 ? void 0 : id.toString()
                },
                include: {
                    user: {
                        select: {
                            email: true,
                            userid: true,
                            profileImage: true,
                            contactNumber: true
                        }
                    },
                },
            }),
        ]);
        // Get overall attendance data - aggregated
        const overallAttendance = yield db_1.prismaClient.attendanceday.groupBy({
            by: ['status'],
            where: {
                studentId: id === null || id === void 0 ? void 0 : id.toString(),
                // You can optionally add a date range if needed
                // date: {
                //     gte: new Date(new Date().getFullYear(), 0, 1) // Since start of year
                // }
            },
            _count: true,
        });
        const Attendance = yield db_1.prismaClient.attendanceday.groupBy({
            by: ['status', 'date'],
            where: {
                studentId: id === null || id === void 0 ? void 0 : id.toString(),
                // Optional date range filter
                // date: {
                //     gte: startDate,
                //     lte: endDate
                // }
            },
        });
        let presentCount = 0;
        let absentCount = 0;
        overallAttendance.forEach((record) => {
            if (record.status === 'PRESENT')
                presentCount = record._count;
            if (record.status === 'ABSENT')
                absentCount = record._count;
        });
        return res.status(200).json({
            success: true,
            message: "Student fetched successfully",
            data: {
                student,
                attendance: Attendance,
                presentCount: presentCount,
                absentCount: absentCount
            },
        });
    }
    catch (error) {
        // console.log(req.user.school.id);
        return next(new errorHandler_1.default('Error fetching student', 500));
    }
});
exports.getStudent = getStudent;
//helpers
const getUniqueClass = (className, section, school_Id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return db_1.prismaClient.class.findFirst({
            where: { className, section, schoolId: school_Id },
        });
    }
    catch (error) {
        console.error(error);
        return null;
    }
});
const getClassPerformance = (schoolId) => __awaiter(void 0, void 0, void 0, function* () {
    // Get all classes for the school
    const classes = yield db_1.prismaClient.class.findMany({
        where: { schoolId },
        select: {
            className: true,
            students: {
                select: {
                    id: true
                }
            },
            // You might want to include exam results or other performance metrics
            exams: {
                select: {
                    title: true,
                    // Add other relevant exam fields
                }
            }
        },
        orderBy: {
            className: 'asc'
        }
    });
    // Calculate performance metrics for each class
    // console.log(classes);
    const performanceData = yield Promise.all(classes.map((classData) => __awaiter(void 0, void 0, void 0, function* () {
        // Example: Calculate average exam scores
        const examScores = yield db_1.prismaClient.exam.findMany({
            where: {
                schoolId,
                classId: classData === null || classData === void 0 ? void 0 : classData.id
            },
            select: {
                // Add fields for performance calculation
                status: true
            }
        });
        // Calculate performance percentage (this is an example logic)
        // You should modify this based on your actual performance criteria
        const completedExams = examScores.filter((exam) => exam.status === 'COMPLETED').length;
        const performancePercentage = examScores.length > 0
            ? (completedExams / examScores.length) * 100
            : 0;
        return {
            className: classData.className,
            performance: Math.round(performancePercentage)
        };
    })));
    // Sort by className to maintain consistent order
    performanceData.sort((a, b) => a.className.localeCompare(b.className));
    return {
        labels: performanceData.map(d => d.className),
        datasets: [{
                label: 'Class Performance',
                data: performanceData.map(d => d.performance),
                backgroundColor: 'rgba(255, 159, 64, 0.8)'
            }]
    };
});
exports.default = { createClass, createNotice, assignTask, getAllTeachers: exports.getAllTeachers, getDashboardData: exports.getDashboardData, getStudentData: exports.getStudentData, getTeacher: exports.getTeacher, getStudent: exports.getStudent, getTeacherTimetable, checkTeacherTimetableconflicts, saveTeacherTimetable };
