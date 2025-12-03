"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignmentStatus = exports.TodoStatus = exports.DiaryEntryType = exports.DayOfWeek = exports.TargetAudience = exports.Priority = exports.TaskStatus = exports.AttendanceStatus = exports.AttendanceType = exports.UserRole = void 0;
// Enums
var UserRole;
(function (UserRole) {
    UserRole["SCHOOL"] = "SCHOOL";
    UserRole["TEACHER"] = "TEACHER";
    UserRole["STUDENT"] = "STUDENT";
    UserRole["ADMIN"] = "ADMIN";
})(UserRole || (exports.UserRole = UserRole = {}));
var AttendanceType;
(function (AttendanceType) {
    AttendanceType["PERIOD_WISE"] = "PERIOD_WISE";
    AttendanceType["DAY_WISE"] = "DAY_WISE";
})(AttendanceType || (exports.AttendanceType = AttendanceType = {}));
var AttendanceStatus;
(function (AttendanceStatus) {
    AttendanceStatus["PRESENT"] = "PRESENT";
    AttendanceStatus["ABSENT"] = "ABSENT";
    AttendanceStatus["LATE"] = "LATE";
})(AttendanceStatus || (exports.AttendanceStatus = AttendanceStatus = {}));
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["PENDING"] = "PENDING";
    TaskStatus["COMPLETED"] = "COMPLETED";
    TaskStatus["OVERDUE"] = "OVERDUE";
})(TaskStatus || (exports.TaskStatus = TaskStatus = {}));
var Priority;
(function (Priority) {
    Priority["LOW"] = "LOW";
    Priority["MEDIUM"] = "MEDIUM";
    Priority["HIGH"] = "HIGH";
})(Priority || (exports.Priority = Priority = {}));
var TargetAudience;
(function (TargetAudience) {
    TargetAudience["STUDENTS"] = "STUDENTS";
    TargetAudience["TEACHERS"] = "TEACHERS";
    TargetAudience["BOTH"] = "BOTH";
})(TargetAudience || (exports.TargetAudience = TargetAudience = {}));
var DayOfWeek;
(function (DayOfWeek) {
    DayOfWeek["MONDAY"] = "MONDAY";
    DayOfWeek["TUESDAY"] = "TUESDAY";
    DayOfWeek["WEDNESDAY"] = "WEDNESDAY";
    DayOfWeek["THURSDAY"] = "THURSDAY";
    DayOfWeek["FRIDAY"] = "FRIDAY";
    DayOfWeek["SATURDAY"] = "SATURDAY";
    DayOfWeek["SUNDAY"] = "SUNDAY";
})(DayOfWeek || (exports.DayOfWeek = DayOfWeek = {}));
var DiaryEntryType;
(function (DiaryEntryType) {
    DiaryEntryType["HOMEWORK"] = "HOMEWORK";
    DiaryEntryType["REMARK"] = "REMARK";
    DiaryEntryType["BEHAVIOR"] = "BEHAVIOR";
})(DiaryEntryType || (exports.DiaryEntryType = DiaryEntryType = {}));
var TodoStatus;
(function (TodoStatus) {
    TodoStatus["UPCOMING"] = "UPCOMING";
    TodoStatus["COMPLETED"] = "COMPLETED";
})(TodoStatus || (exports.TodoStatus = TodoStatus = {}));
var AssignmentStatus;
(function (AssignmentStatus) {
    AssignmentStatus["PENDING"] = "PENDING";
    AssignmentStatus["SUBMITTED"] = "SUBMITTED";
    AssignmentStatus["GRADED"] = "GRADED";
})(AssignmentStatus || (exports.AssignmentStatus = AssignmentStatus = {}));
