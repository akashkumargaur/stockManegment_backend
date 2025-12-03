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
exports.getteacherById = void 0;
const fs_1 = __importDefault(require("fs"));
const catchAsyncError_1 = require("../middleware/catchAsyncError");
const db_1 = require("../lib/db");
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const prisma_1 = require("../types/prisma");
const azure_storage_1 = require("../utils/azure-storage");
const getHistoryAttendanceold = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { classId, date } = req.params;
    if (!classId || !date) {
        return next(new errorHandler_1.default("Invalid or missing data", 400));
    }
    console.log("classId,date", classId, date);
    try {
        const attendanceRecords = yield db_1.prismaClient.attendanceday.findMany({
            where: {
                schoolId: (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.schoolId,
                markedById: (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.id,
                classId: classId,
                date: new Date(date)
            },
            include: {
                student: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profileImage: true
                    }
                }
            }
        });
        console.log("attendanceRecords", attendanceRecords);
        const formattedAttendance = attendanceRecords.map((record) => ({
            id: record.student.id,
            firstName: record.student.firstName,
            lastName: record.student.lastName,
            imageUrl: record.student.profileImage,
            isPresent: record.status === 'PRESENT'
        }));
        const presentCount = formattedAttendance.filter((student) => student.isPresent).length;
        const absentCount = formattedAttendance.length - presentCount;
        res.status(200).json({
            success: true,
            data: {
                students: formattedAttendance,
                presentCount,
                absentCount
            }
        });
    }
    catch (error) {
        console.error('Error fetching history attendance:', error);
        return next(new errorHandler_1.default("Failed to fetch history attendance", 500));
    }
}));
//get student attendance
const getHistoryAttendance = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { classId, date } = req.params;
    const schoolId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.schoolId;
    console.log(req.user);
    if (!classId || !date || !schoolId) {
        return next(new errorHandler_1.default("Invalid or missing data", 400));
    }
    try {
        // Convert date string to start and end of the day
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        // Get all students in the class
        const classStudents = yield db_1.prismaClient.student.findMany({
            where: {
                classId,
                schoolId,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                user: {
                    select: {
                        profileImage: true
                    }
                },
                // Include attendance records for the specific date
                attendancedays: {
                    where: {
                        date: {
                            gte: startDate,
                            lte: endDate
                        },
                        classId,
                        schoolId
                    }
                }
            }
        });
        // Format the attendance data
        const formattedAttendance = classStudents.map((student) => {
            const attendanceRecord = student.attendancedays[0];
            return {
                id: student.id,
                firstName: student.firstName,
                lastName: student.lastName,
                imageUrl: student === null || student === void 0 ? void 0 : student.user.profileImage,
                status: (attendanceRecord === null || attendanceRecord === void 0 ? void 0 : attendanceRecord.status) || prisma_1.AttendanceStatus.ABSENT,
                isPresent: (attendanceRecord === null || attendanceRecord === void 0 ? void 0 : attendanceRecord.status) === prisma_1.AttendanceStatus.PRESENT
            };
        });
        // Calculate attendance statistics
        const presentCount = formattedAttendance.filter((student) => student.isPresent).length;
        const absentCount = classStudents.length - presentCount;
        // Return the response
        res.status(200).json({
            success: true,
            students: formattedAttendance,
            data: {
                totalStudents: classStudents.length,
                presentCount,
                absentCount,
                date: startDate
            }
        });
    }
    catch (error) {
        console.error('Error fetching history attendance:', error);
        return next(new errorHandler_1.default("Failed to fetch history attendance", 500));
    }
}));
//get student attendance
const UploadImg = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const user = req.user;
    if (!req.file) {
        return next(new errorHandler_1.default('No file uploaded', 400));
    }
    console.log(user);
    if ((user === null || user === void 0 ? void 0 : user.profileImage) !== null && (user === null || user === void 0 ? void 0 : user.profileImage.length) > 0) {
        console.log("user?.profileImage");
        const deletefile = yield (0, azure_storage_1.deleteFile)(user === null || user === void 0 ? void 0 : user.profileImage);
        if (!deletefile) {
            return next(new errorHandler_1.default('somthing went wrong while deleting img', 500));
        }
    }
    try {
        const fileUrl = yield (0, azure_storage_1.uploadFile)({
            originalFilename: req.file.originalname,
            filepath: req.file.path
        });
        if (!fileUrl) {
            return next(new errorHandler_1.default('File upload failed', 500));
        }
        // console.log(req.user)
        // Update user profile picture in database
        const updatedUser = yield db_1.prismaClient.user.update({
            where: { id: req.user.id },
            data: { profileImage: fileUrl }
        });
        // Clean up local file
        fs_1.default.unlinkSync(req.file.path);
        res.status(200).json({
            success: true,
            data: {
                profilePicture: fileUrl,
                user: updatedUser
            }
        });
    }
    catch (error) {
        // Clean up local file if exists
        if ((_a = req.file) === null || _a === void 0 ? void 0 : _a.path) {
            fs_1.default.unlinkSync(req.file.path);
        }
        return next(new errorHandler_1.default("Something went wrong ", 500));
    }
}));
// Get all menu data (todos, assignments, and exams) for a teacher
const getTeacherMenuData = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const teacherId = req.user.teacher.id;
        if (!teacherId) {
            return next(new errorHandler_1.default("Teacher ID is required", 400));
        }
        // Get all todos
        const todos = yield db_1.prismaClient.todo.findMany({
            where: {
                teacherId
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: {
                dueDate: 'asc'
            }
        });
        // Get all assignments
        const assignments = yield db_1.prismaClient.assignment.findMany({
            where: {
                teacherId
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: {
                dueDate: 'asc'
            }
        });
        // Get all exams
        const exams = yield db_1.prismaClient.exam.findMany({
            where: {
                teacherId
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: {
                date: 'asc'
            }
        });
        // Format todos
        const formattedTodos = todos.map((task) => {
            var _a;
            return ({
                duedate: `${new Date(task.dueDate).getDate()} ${new Date(task.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: task.title,
                className: `${((_a = task.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: task.description,
                time: `${String(new Date(task.dueDate).getHours()).padStart(2, '0')}:${String(new Date(task.dueDate).getMinutes()).padStart(2, '0')}`,
                status: task.status === 'UPCOMING' ? 'Due soon' : task.status,
                createdAt: `${new Date(task.createdAt).getDate()} ${new Date(task.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        // Format exams
        const formattedExams = exams.map((exam) => {
            var _a;
            return ({
                duedate: `${new Date(exam.date).getDate()} ${new Date(exam.date).toLocaleString('default', { month: 'short' })}`,
                title: exam.title,
                className: `${((_a = exam.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: exam.description,
                time: `${String(new Date(exam.date).getHours()).padStart(2, '0')}:${String(new Date(exam.date).getMinutes()).padStart(2, '0')}`,
                status: exam.status === 'UPCOMING' ? 'Upcoming' : exam.status,
                createdAt: `${new Date(exam.createdAt).getDate()} ${new Date(exam.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        // Format assignments
        const formattedAssignments = assignments.map((assignment) => {
            var _a;
            return ({
                duedate: `${new Date(assignment.dueDate).getDate()} ${new Date(assignment.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: assignment.title,
                className: `${((_a = assignment.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: assignment.description,
                time: `${String(new Date(assignment.dueDate).getHours()).padStart(2, '0')}:${String(new Date(assignment.dueDate).getMinutes()).padStart(2, '0')}`,
                status: assignment.status === 'PENDING' ? 'Upcoming' : assignment.status,
                createdAt: `${new Date(assignment.createdAt).getDate()} ${new Date(assignment.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        // Sort each array by date and time
        const sortByDateTime = (a, b) => {
            const dateA = new Date(`${a.duedate} ${a.time}`);
            const dateB = new Date(`${b.duedate} ${b.time}`);
            return dateA.getTime() - dateB.getTime();
        };
        const sortedTodos = formattedTodos.sort(sortByDateTime);
        const sortedExams = formattedExams.sort(sortByDateTime);
        const sortedAssignments = formattedAssignments.sort(sortByDateTime);
        res.status(200).json({
            success: true,
            data: {
                todos: sortedTodos,
                exams: sortedExams,
                assignments: sortedAssignments
            },
            message: "Menu data fetched successfully"
        });
    }
    catch (error) {
        console.error(error);
        return next(new errorHandler_1.default("Something went wrong", 500));
    }
});
//mark class attendance
const markClassAttendance = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    const schoolId = (_d = (_c = req.user) === null || _c === void 0 ? void 0 : _c.teacher) === null || _d === void 0 ? void 0 : _d.schoolId;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { classId } = req.params;
    const { attendanceData } = req.body;
    //   console.log(attendanceData);
    if (!classId || !attendanceData) {
        return next(new errorHandler_1.default("Invalid or missing data", 400));
    }
    try {
        // Check school settings
        const school = yield db_1.prismaClient.school.findUnique({
            where: { id: schoolId },
            select: { periodAttendance: true }
        });
        if (!school) {
            return next(new errorHandler_1.default("School not found", 404));
        }
        if (school.periodAttendance) {
            return next(new errorHandler_1.default("Period attendance is not allowed", 400));
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dayOfWeekMapping = {
            0: prisma_1.DayOfWeek.SUNDAY,
            1: prisma_1.DayOfWeek.MONDAY,
            2: prisma_1.DayOfWeek.TUESDAY,
            3: prisma_1.DayOfWeek.WEDNESDAY,
            4: prisma_1.DayOfWeek.THURSDAY,
            5: prisma_1.DayOfWeek.FRIDAY,
            6: prisma_1.DayOfWeek.SATURDAY
        };
        const currentDayOfWeek = dayOfWeekMapping[today.getDay()];
        // Use createMany instead of multiple create operations
        yield db_1.prismaClient.$transaction([
            // First delete existing records
            db_1.prismaClient.attendanceday.deleteMany({
                where: {
                    classId,
                    schoolId: schoolId,
                    day: currentDayOfWeek,
                    date: {
                        gte: today,
                        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) // Next day
                    }
                }
            }),
            // Then create all new records in a single operation
            db_1.prismaClient.attendanceday.createMany({
                data: attendanceData.map((attendance) => ({
                    studentId: attendance.studentId,
                    classId,
                    schoolId,
                    date: today,
                    status: attendance.status ? prisma_1.AttendanceStatus.PRESENT : prisma_1.AttendanceStatus.ABSENT,
                    day: currentDayOfWeek,
                    markedById: teacherId
                }))
            })
        ]);
        res.status(200).json({
            success: true,
            message: "Attendance marked successfully"
        });
    }
    catch (error) {
        console.error('Error marking attendance:', error);
        return next(new errorHandler_1.default("Failed to mark attendance", 500));
    }
}));
//marks student attendance:TODO
const markStudentAttendance = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    const schoolId = (_d = (_c = req.user) === null || _c === void 0 ? void 0 : _c.teacher) === null || _d === void 0 ? void 0 : _d.schoolId;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { classId } = req.params;
    const { studentId, date, status } = req.body;
    if (!classId || !studentId || !date || !status) {
        return next(new errorHandler_1.default("Invalid or missing data", 400));
    }
    try {
        const school = yield db_1.prismaClient.school.findUnique({
            where: { id: schoolId },
            select: { periodAttendance: true }
        });
        if (!school) {
            return next(new errorHandler_1.default("School not found", 404));
        }
        if (school.periodAttendance) {
            return next(new errorHandler_1.default("Period attendance is not allowed", 400));
        }
        const today = new Date(date);
        const dayOfWeekMapping = {
            0: prisma_1.DayOfWeek.SUNDAY,
            1: prisma_1.DayOfWeek.MONDAY,
            2: prisma_1.DayOfWeek.TUESDAY,
            3: prisma_1.DayOfWeek.WEDNESDAY,
            4: prisma_1.DayOfWeek.THURSDAY,
            5: prisma_1.DayOfWeek.FRIDAY,
            6: prisma_1.DayOfWeek.SATURDAY
        };
        const currentDayOfWeek = dayOfWeekMapping[today.getDay()];
        // Convert status string to AttendanceStatus enum
        const attendanceStatus = status === true ? prisma_1.AttendanceStatus.PRESENT : prisma_1.AttendanceStatus.ABSENT;
        const existingAttendance = yield db_1.prismaClient.attendanceday.findFirst({
            where: {
                studentId,
                classId,
                date: today,
                day: currentDayOfWeek
            }
        });
        let attendanceRecord;
        if (existingAttendance) {
            // Update existing record
            attendanceRecord = yield db_1.prismaClient.attendanceday.update({
                where: { id: existingAttendance.id },
                data: { status: attendanceStatus }
            });
        }
        else {
            // Create new record
            attendanceRecord = yield db_1.prismaClient.attendanceday.create({
                data: {
                    studentId,
                    classId,
                    schoolId,
                    date: today,
                    status: attendanceStatus,
                    day: currentDayOfWeek,
                    markedById: teacherId
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "Attendance marked successfully",
            attendanceRecord
        });
    }
    catch (error) {
        console.error('Error marking attendance:', error);
        return next(new errorHandler_1.default("Failed to mark attendance", 500));
    }
}));
//marks teacher attendance:TODO
const markTeacherAttendance = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    return res.status(300).json({
        success: true,
        message: "in working"
    });
}));
//create announcement
const createAnnouncement = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const school_Id = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.schoolId;
    if (!school_Id) {
        return next(new errorHandler_1.default("something went wrong", 400));
    }
    const { title, className, sectionId, content, image, expiryDate } = req.body;
    if (!title || !className || !content || !expiryDate) {
        return next(new errorHandler_1.default("title or className or content is required", 400));
    }
    const formattedExpiryDate = new Date(expiryDate).toISOString();
    try {
        const newAnnouncement = yield db_1.prismaClient.announcement.create({
            data: {
                title,
                className,
                sectionId,
                content,
                image,
                expiryDate: formattedExpiryDate,
                schoolId: school_Id,
            }
        });
        res.status(201).json({ message: "Announcement created successfully", newAnnouncement });
    }
    catch (error) {
        return next(new errorHandler_1.default("something went wrong while creating announcement", 400));
    }
}));
//assign student task
const assignStudentTask = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const school_Id = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.schoolId;
    if (!school_Id) {
        return next(new errorHandler_1.default("something went wrong", 400));
    }
    const { subject, content, dueDate, status, entryType } = req.body;
    if (!subject || !content || !dueDate) {
        return next(new errorHandler_1.default("fill the required fields", 400));
    }
    if (entryType !== "HOMEWORK" && entryType !== "REMARK" && entryType !== "BEHAVIOR") {
        return next(new errorHandler_1.default("wrong entry type", 400));
    }
    if (status !== "PENDING" && status !== "COMPLETED" && status !== "OVERDUE") {
        return next(new errorHandler_1.default("wrong status type", 400));
    }
    const formattedDueDate = new Date(dueDate).toISOString();
    try {
        const newDiaryentry = yield db_1.prismaClient.studentDiary.create({
            data: {
                subject,
                content,
                dueDate: formattedDueDate,
                status,
                entryType: entryType,
                teacherId: req.user.teacher.id,
                schoolId: school_Id,
            }
        });
        res.status(201).json({ message: "Notice created successfully", newDiaryentry });
    }
    catch (error) {
        return next(new errorHandler_1.default("something went wrong while creating notice", 400));
    }
}));
const createTodo = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    // console.log(teacherId,schoolId);
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { title, description, dueDate, value } = req.body;
    if (!title || !description || !dueDate || !value) {
        return next(new errorHandler_1.default("Missing required fields", 400));
    }
    const dataclass = yield db_1.prismaClient.class.findFirst({
        where: {
            id: value
        }
    });
    if (!dataclass) {
        return next(new errorHandler_1.default("class not found", 404));
    }
    try {
        const newTodo = yield db_1.prismaClient.todo.create({
            data: {
                title,
                classId: value,
                className: `${dataclass.className}-${dataclass.section}`,
                description,
                dueDate: new Date(dueDate),
                status: "UPCOMING",
                teacherId,
                schoolId,
            }
        });
        res.status(200).json({
            success: true,
            message: "Todo created successfully",
            todo: newTodo
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to create todo", 500));
    }
}));
// Get todos for a teacher
const getTodos = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { classid } = req.query;
    if (!classid) {
        return next(new errorHandler_1.default("no class selected", 401));
    }
    // console.log("aksd",classid);
    // const where: any = { teacherId };
    // if (status === "UPCOMING" || status === "COMPLETED") {
    //     where.status = status;
    // }
    try {
        const todos = yield db_1.prismaClient.todo.findMany({
            where: {
                teacherId,
                classId: classid,
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: { dueDate: 'asc' },
        });
        const formattedTodos = todos.map((task) => {
            var _a;
            return ({
                duedate: `${new Date(task.dueDate).getDate()} ${new Date(task.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: task.title,
                className: `${((_a = task.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: task.description,
                time: `${String(new Date(task.dueDate).getHours()).padStart(2, '0')}:${String(new Date(task.dueDate).getMinutes()).padStart(2, '0')}`,
                status: task.status === 'UPCOMING' ? 'Due soon' : task.status,
                createdAt: `${new Date(task.createdAt).getDate()} ${new Date(task.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        res.status(200).json({
            success: true,
            message: "Todos fetched successfully",
            todos: formattedTodos
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch todos", 500));
    }
}));
const createExam = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    const { classId } = req.params;
    // console.log(teacherId,schoolId);
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { title, description, endDate } = req.body;
    if (!title || !description || !endDate) {
        return next(new errorHandler_1.default("Missing required fields", 400));
    }
    const dataclass = yield db_1.prismaClient.class.findFirst({
        where: {
            id: classId
        }
    });
    if (!dataclass) {
        return next(new errorHandler_1.default("class not found", 404));
    }
    try {
        const newExam = yield db_1.prismaClient.exam.create({
            data: {
                title,
                description,
                date: new Date(endDate),
                status: "UPCOMING",
                teacherId,
                schoolId,
                classId,
                className: `${dataclass.className}-${dataclass.section}`,
            }
        });
        res.status(200).json({
            success: true,
            message: "Todo created successfully",
            todo: newExam
        });
    }
    catch (error) {
        console.log(error);
        return next(new errorHandler_1.default("Failed to create exam", 500));
    }
}));
// Get todos for a teacher
const getExams = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { classid } = req.query;
    if (!classid) {
        return next(new errorHandler_1.default("no class selected", 401));
    }
    try {
        const exams = yield db_1.prismaClient.exam.findMany({
            where: {
                teacherId,
                classId: classid,
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: { updatedAt: 'asc' },
        });
        const formattedExams = exams.map((exam) => {
            var _a;
            return ({
                duedate: `${new Date(exam.date).getDate()} ${new Date(exam.date).toLocaleString('default', { month: 'short' })}`,
                title: exam.title,
                className: `${((_a = exam.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: exam.description,
                time: `${String(new Date(exam.date).getHours()).padStart(2, '0')}:${String(new Date(exam.date).getMinutes()).padStart(2, '0')}`,
                status: exam.status === 'UPCOMING' ? 'Upcoming' : exam.status,
                createdAt: `${new Date(exam.createdAt).getDate()} ${new Date(exam.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        res.status(200).json({
            success: true,
            message: "Exams fetched successfully",
            exams: formattedExams
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch exam", 500));
    }
}));
// Update todo status
const updateTodoStatus = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { todoId } = req.params;
    const { status } = req.body;
    if (!status || (status !== "UPCOMING" && status !== "COMPLETED")) {
        return next(new errorHandler_1.default("Invalid status", 400));
    }
    try {
        const updatedTodo = yield db_1.prismaClient.todo.updateMany({
            where: { id: todoId, teacherId },
            data: { status }
        });
        if (updatedTodo.count === 0) {
            return next(new errorHandler_1.default("Todo not found or unauthorized", 404));
        }
        res.status(200).json({
            success: true,
            message: "Todo status updated successfully",
            todo: updatedTodo
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to update todo status", 500));
    }
}));
const getTeacherSchedule = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const today = new Date();
    const dayOfWeekMapping = {
        0: prisma_1.DayOfWeek.SUNDAY,
        1: prisma_1.DayOfWeek.MONDAY,
        2: prisma_1.DayOfWeek.TUESDAY,
        3: prisma_1.DayOfWeek.WEDNESDAY,
        4: prisma_1.DayOfWeek.THURSDAY,
        5: prisma_1.DayOfWeek.FRIDAY,
        6: prisma_1.DayOfWeek.SATURDAY
    };
    const currentDayOfWeek = dayOfWeekMapping[today.getDay()];
    // const currentDayOfWeek = dayOfWeek.MONDAY;
    try {
        const schedule = yield db_1.prismaClient.timetable.findMany({
            where: {
                teacherId,
                schoolId,
                dayOfWeek: currentDayOfWeek,
            },
            include: {
                class: {
                    select: {
                        className: true,
                        section: true,
                    },
                },
            },
            orderBy: {
                startTime: 'asc',
            },
        });
        const currentTime = new Date();
        const formattedSchedule = schedule.map((item) => ({
            id: item.id,
            subject: item.subject,
            day: currentDayOfWeek,
            startTime: item.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            endTime: item.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            classId: item.classId,
            className: `${item.class.className}-${item.class.section}`,
            isAccessible: currentTime >= item.startTime && currentTime <= item.endTime,
        }));
        //upcoming Activites
        const upcomingActivities = yield Promise.all([
            // Get Tasks
            db_1.prismaClient.todo.findMany({
                where: {
                    schoolId,
                    dueDate: { gte: new Date() }
                },
                take: 4,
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
        const formattedActivities = [
            ...upcomingActivities[0].map((task) => ({
                duedate: `${new Date(task.dueDate).getDate()} ${new Date(task.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: task.title,
                className: task.className,
                description: task.description,
                time: `${new Date(task.dueDate).getHours()}:${new Date(task.dueDate).getMinutes()}`,
                status: 'Due soon',
                createdAt: `${new Date(task.createdAt).getDate()} ${new Date(task.createdAt).toLocaleString('default', { month: 'short' })}`
            })),
            ...upcomingActivities[1].map((exam) => ({
                duedate: new Date(exam.date).getDate().toString(),
                title: exam.title,
                className: exam.className,
                description: exam.description,
                time: `${new Date(exam.date).getHours()}:${new Date(exam.date).getMinutes()}`,
                status: 'Upcoming',
                createdAt: `${new Date(exam.createdAt).getDate()} ${new Date(exam.createdAt).toLocaleString('default', { month: 'short' })}`
            })),
            ...upcomingActivities[2].map((assignment) => ({
                duedate: `${new Date(assignment.dueDate).getDate()} ${new Date(assignment.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: assignment.title,
                className: assignment.className,
                description: assignment.description,
                time: `${new Date(assignment.dueDate).getHours()}:${new Date(assignment.dueDate).getMinutes()}`,
                status: 'Upcoming',
                createdAt: `${new Date(assignment.createdAt).getDate()} ${new Date(assignment.createdAt).toLocaleString('default', { month: 'short' })}`
            }))
        ].sort((a, b) => parseInt(a.duedate) - parseInt(b.duedate));
        console.log(formattedActivities);
        res.status(200).json({
            success: true,
            message: "Teacher schedule fetched successfully",
            schedule: formattedSchedule,
            upcomingActivities: formattedActivities,
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher schedule", 500));
    }
}));
const getClassDetails = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { classId } = req.params;
    // console.log(req.user);
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    try {
        const classDetails = yield db_1.prismaClient.class.findUnique({
            where: { id: classId },
            include: {
                students: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profileImage: true,
                        rollNumber: true,
                        user: {
                            select: {
                                userid: true,
                                profileImage: true
                            }
                        }
                    },
                    orderBy: { rollNumber: 'asc' },
                },
            },
        });
        if (!classDetails) {
            return next(new errorHandler_1.default("Class not found", 404));
        }
        // console.log(classDetails);
        // if (classDetails.teacherId !== teacherId) {
        //     return next(new ErrorHandler("Unauthorized to access this class", 403));
        // }
        res.status(200).json({
            success: true,
            message: "Class details fetched successfully",
            className: `${classDetails.className}-${classDetails.section}`,
            students: classDetails.students,
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch class details", 500));
    }
}));
const getAllStudents = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    const { classId } = req.params;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    try {
        const students = yield db_1.prismaClient.class.findMany({
            where: { id: classId },
            include: {
                students: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profileImage: true,
                        rollNumber: true,
                    },
                    orderBy: [
                        { class: { className: 'asc' } },
                        { class: { section: 'asc' } },
                        { firstName: 'asc' },
                    ],
                },
            },
        });
        res.status(200).json({
            success: true,
            students: students
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch all students", 500));
    }
}));
// Create a new assignment
const createAssignment = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const schoolId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.teacher.schoolId;
    // const {classId} = req.params;
    // const classId = req.params.classId;
    if (!teacherId || !schoolId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { title, description, dueDate, value } = req.body;
    if (!title || !description || !dueDate || !value) {
        return next(new errorHandler_1.default("Missing required fields", 400));
    }
    const dataclass = yield db_1.prismaClient.class.findFirst({
        where: {
            id: value
        }
    });
    if (!dataclass) {
        return next(new errorHandler_1.default("class not found", 404));
    }
    try {
        const newAssignment = yield db_1.prismaClient.assignment.create({
            data: {
                title,
                description,
                classId: value,
                className: `${dataclass.className}-${dataclass.section}`,
                dueDate: new Date(dueDate),
                status: "PENDING",
                teacherId,
                schoolId,
            }
        });
        res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            assignment: newAssignment
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to create assignment", 500));
    }
}));
// Get assignments for a specific class
const getAssignmentsForClass = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const { classId } = req.params;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    try {
        const assignments = yield db_1.prismaClient.assignment.findMany({
            where: {
                teacherId,
                classId,
            },
            include: {
                class: {
                    select: {
                        className: true
                    }
                }
            },
            orderBy: { dueDate: 'asc' },
        });
        const formattedAssignments = assignments.map((assignment) => {
            var _a;
            return ({
                duedate: `${new Date(assignment.dueDate).getDate()} ${new Date(assignment.dueDate).toLocaleString('default', { month: 'short' })}`,
                title: assignment.title,
                className: `${((_a = assignment.class) === null || _a === void 0 ? void 0 : _a.className) || ''}`,
                description: assignment.description,
                time: `${String(new Date(assignment.dueDate).getHours()).padStart(2, '0')}:${String(new Date(assignment.dueDate).getMinutes()).padStart(2, '0')}`,
                status: assignment.status === 'PENDING' ? 'Upcoming' : assignment.status,
                createdAt: `${new Date(assignment.createdAt).getDate()} ${new Date(assignment.createdAt).toLocaleString('default', { month: 'short' })}`
            });
        });
        res.status(200).json({
            success: true,
            message: "Assignments fetched successfully",
            assignments: formattedAssignments
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch assignments", 500));
    }
}));
// Update assignment status
const updateAssignmentStatus = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { assignmentId } = req.params;
    const { status } = req.body;
    if (!status || !["PENDING", "SUBMITTED", "GRADED"].includes(status)) {
        return next(new errorHandler_1.default("Invalid status", 400));
    }
    try {
        const updatedAssignment = yield db_1.prismaClient.assignment.updateMany({
            where: { id: assignmentId, teacherId },
            data: { status }
        });
        if (updatedAssignment.count === 0) {
            return next(new errorHandler_1.default("Assignment not found or unauthorized", 404));
        }
        res.status(200).json({
            success: true,
            message: "Assignment status updated successfully",
            assignment: updatedAssignment
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to update assignment status", 500));
    }
}));
//todo:connecting attendance with timetable
const getTeacherHistory = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const teacherId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher.id;
    const { date } = req.query;
    // console.log(date);
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    if (!date || typeof date !== 'string') {
        return next(new errorHandler_1.default("Valid date is required", 400));
    }
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    if (isNaN(startOfDay.getTime())) {
        return next(new errorHandler_1.default("Invalid date format", 400));
    }
    try {
        const attendanceRecords = yield db_1.prismaClient.attendanceday.findMany({
            where: {
                markedById: teacherId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
            select: {
                classId: true,
                day: true,
                class: {
                    select: {
                        className: true,
                        section: true,
                    },
                },
            },
            distinct: ['classId'],
        });
        if (attendanceRecords.length > 0) {
            console.log(attendanceRecords);
            const classes = attendanceRecords.map((record) => ({
                id: record.classId,
                day: record.day,
                className: `${record.class.className}-${record.class.section}`,
            }));
            res.status(200).json({
                success: true,
                message: "Teacher history fetched successfully",
                hasMarkedAttendance: true,
                history: classes,
            });
        }
        else {
            res.status(200).json({
                success: true,
                message: "Teacher history fetched successfully",
                hasMarkedAttendance: false,
                history: [],
            });
        }
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch teacher history", 500));
    }
}));
const getTodoWithFilter = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { classid } = req.query;
    console.log(classid);
    if (!classid) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    try {
        // const todos = await prismaClient.todo.findMany({
        //     where:{
        //         teacherId,
        //         classId:classid
        //     },
        //     orderBy: { dueDate: 'asc' },
        //     include: {
        //         class: {
        //             select: {
        //                 className: true,
        //                 section: true
        //             }
        //         }
        //     }
        // });
        if (!teacherId) {
            return next(new errorHandler_1.default("Unauthorized", 401));
        }
        res.status(200).json({
            success: true,
            message: "Todos fetched successfully",
            // todos: todos
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch todos", 500));
    }
}));
// Get assignments with filter
const getAssignmentWithFilter = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const teacherId = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a.teacher) === null || _b === void 0 ? void 0 : _b.id;
    if (!teacherId) {
        return next(new errorHandler_1.default("Unauthorized", 401));
    }
    const { status } = req.query;
    const where = { teacherId };
    if (status === "PENDING" || status === "SUBMITTED" || status === "GRADED") {
        where.status = status;
    }
    try {
        const assignments = yield db_1.prismaClient.assignment.findMany({
            where,
            orderBy: { dueDate: 'asc' },
            include: {
                class: {
                    select: {
                        className: true,
                        section: true
                    }
                }
            }
        });
        res.status(200).json({
            success: true,
            message: "Assignments fetched successfully",
            assignments: assignments
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch assignments", 500));
    }
}));
// Get assignments with filter
const getstudentById = (0, catchAsyncError_1.catchAsynError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { studentId } = req.params;
    if (!studentId) {
        return next(new errorHandler_1.default("Student ID is required", 400));
    }
    try {
        const student = yield db_1.prismaClient.student.findUnique({
            where: { id: studentId },
            include: {
                user: {
                    select: {
                        contactNumber: true,
                        profileImage: true,
                        userid: true,
                        email: true
                    }
                }
            }
        });
        if (!student) {
            return next(new errorHandler_1.default("Student not found", 404));
        }
        res.status(200).json({
            success: true,
            message: "Student fetched successfully",
            student: student
        });
    }
    catch (error) {
        return next(new errorHandler_1.default("Failed to fetch student", 500));
    }
}));
//helpers
const getteacherById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return db_1.prismaClient.teacher.findUnique({
            where: { userId: id },
        });
    }
    catch (error) {
        console.error(error);
        return null;
    }
});
exports.getteacherById = getteacherById;
exports.default = { markStudentAttendance, markTeacherAttendance, createAnnouncement, assignStudentTask, createTodo, getTodos, updateTodoStatus, getTeacherSchedule, getClassDetails, getAllStudents, createAssignment, getAssignmentsForClass, updateAssignmentStatus, getTeacherHistory, getTodoWithFilter, getAssignmentWithFilter, getstudentById, createExam, getExams, getHistoryAttendance, getTeacherMenuData, getHistoryAttendanceold, markClassAttendance, UploadImg };
