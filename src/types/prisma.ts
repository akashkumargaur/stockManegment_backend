// Enums
export enum UserRole {
    SCHOOL = 'SCHOOL',
    TEACHER = 'TEACHER',
    STUDENT = 'STUDENT',
    ADMIN = 'ADMIN'
  }
  
  export enum AttendanceType {
    PERIOD_WISE = 'PERIOD_WISE',
    DAY_WISE = 'DAY_WISE'
  }
  
  export enum AttendanceStatus {
    PRESENT = 'PRESENT',
    ABSENT = 'ABSENT',
    LATE = 'LATE'
  }
  
  export enum TaskStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    OVERDUE = 'OVERDUE'
  }
  
  export enum Priority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH'
  }
  
  export enum TargetAudience {
    STUDENTS = 'STUDENTS',
    TEACHERS = 'TEACHERS',
    BOTH = 'BOTH'
  }
  
  export enum DayOfWeek {
    MONDAY = 'MONDAY',
    TUESDAY = 'TUESDAY',
    WEDNESDAY = 'WEDNESDAY',
    THURSDAY = 'THURSDAY',
    FRIDAY = 'FRIDAY',
    SATURDAY = 'SATURDAY',
    SUNDAY = 'SUNDAY'
  }
  
  export enum DiaryEntryType {
    HOMEWORK = 'HOMEWORK',
    REMARK = 'REMARK',
    BEHAVIOR = 'BEHAVIOR'
  }
  
  export enum TodoStatus {
    UPCOMING = 'UPCOMING',
    COMPLETED = 'COMPLETED'
  }
  
  export enum AssignmentStatus {
    PENDING = 'PENDING',
    SUBMITTED = 'SUBMITTED',
    GRADED = 'GRADED'
  }
  
  // Interfaces
  export interface User {
    id: string;
    email: string;
    contactNumber?: string;
    password: string;
    salt: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
    school?: School;
    teacher?: Teacher;
    student?: Student;
  }
  
  export interface School {
    id: string;
    userId?: string;
    schoolName: string;
    address: string;
    periodAttendance: boolean;
    createdAt: Date;
    updatedAt: Date;
    user?: User;
    teachers: Teacher[];
    students: Student[];
    classes: Class[];
    tasks: Task[];
    todos: Todo[];
    assignments: Assignment[];
    attendancedays: Attendanceday[];
    attendancePeriods: AttendancePeriod[];
    announcements: Announcement[];
    notices: Notice[];
    exams: Exam[];
    studentDiaries: StudentDiary[];
    timetables: Timetable[];
  }
  
  export interface Class {
    id: string;
    className: string;
    section: number;
    schoolId: string;
    teacherId?: string;
    school: School;
    teacher?: Teacher;
    students: Student[];
    timetables: Timetable[];
    todos: Todo[];
    exams: Exam[];
    assignments: Assignment[];
    attendancePeriods: AttendancePeriod[];
    attendanceday: Attendanceday[];
    attendanceType: AttendanceType;
  }
  
  export interface Teacher {
    id: string;
    userId: string;
    schoolId: string;
    dateOfBirth: Date;
    gender: string;
    address: string;
    firstName: string;
    lastName?: string;
    profileImage?: string;
    subject: string;
    createdAt: Date;
    updatedAt: Date;
    user: User;
    school: School;
    classes: Class[];
    exams: Exam[];
    todos: Todo[];
    assignments: Assignment[];
    attendancedaysMarked: Attendanceday[];
    attendancePeriodsMarked: AttendancePeriod[];
    tasksAssigned: Task[];
    tasksAssignedTo: Task[];
    studentDiaries: StudentDiary[];
    timetables: Timetable[];
  }
  
  export interface Student {
    id: string;
    userId: string;
    schoolId: string;
    classId?: string;
    admissionNumber: string;
    rollNumber?: string;
    admissionDate: Date;
    dateOfBirth: Date;
    gender: string;
    profileImage?: string;
    address: string;
    firstName: string;
    lastName?: string;
    createdAt: Date;
    updatedAt: Date;
    user: User;
    school: School;
    class?: Class;
    attendancedays: Attendanceday[];
    attendancePeriods: AttendancePeriod[];
    studentDiaries: StudentDiary[];
  }
  
  export interface Attendanceday {
    id: string;
    studentId: string;
    schoolId: string;
    classId: string;
    date: Date;
    status: AttendanceStatus;
    day: DayOfWeek;
    markedById: string;
    student: Student;
    school: School;
    class: Class;
    markedBy: Teacher;
  }
  
  export interface AttendancePeriod {
    id: string;
    studentId: string;
    classId: string;
    schoolId: string;
    date: Date;
    day: DayOfWeek;
    period: number;
    status: AttendanceStatus;
    markedById: string;
    student: Student;
    school: School;
    class: Class;
    markedBy: Teacher;
  }
  
  export interface Announcement {
    id: string;
    schoolId: string;
    className: string;
    sectionId?: string;
    title: string;
    content: string;
    image?: string;
    datePosted: Date;
    expiryDate?: Date;
    school: School;
  }
  
  export interface Notice {
    id: string;
    schoolId: string;
    title: string;
    content: string;
    image?: string;
    datePosted: Date;
    targetAudience: TargetAudience;
    expiryDate?: Date;
    school: School;
  }
  
  export interface Task {
    id: string;
    assignedById: string;
    assignedToId: string;
    assignedByName: string;
    schoolId: string;
    title: string;
    description: string;
    dueDate: Date;
    status: TaskStatus;
    priority: Priority;
    createdDate: Date;
    lastUpdatedDate: Date;
    assignedBy: Teacher;
    assignedTo: Teacher;
    school: School;
  }
  
  export interface StudentDiary {
    id: string;
    teacherId: string;
    schoolId: string;
    studentId?: string;
    date: Date;
    entryType: DiaryEntryType;
    subject?: string;
    content: string;
    dueDate?: Date;
    status: TaskStatus;
    teacher: Teacher;
    school: School;
    student?: Student;
  }
  
  export interface Timetable {
    id: string;
    teacherId: string;
    schoolId: string;
    classId: string;
    dayOfWeek: DayOfWeek;
    subject: string;
    period: number;
    startTime: Date;
    endTime: Date;
    substituteTeacherId?: string;
    teacher: Teacher;
    school: School;
    class: Class;
  }
  
  export interface Exam {
    id: string;
    teacherId: string;
    schoolId: string;
    classId?: string;
    title: string;
    description: string;
    date: Date;
    status: TodoStatus;
    createdAt: Date;
    updatedAt: Date;
    teacher: Teacher;
    school: School;
    class?: Class;
  }
  
  export interface Todo {
    id: string;
    teacherId: string;
    schoolId: string;
    classId?: string;
    title: string;
    description: string;
    dueDate: Date;
    status: TodoStatus;
    createdAt: Date;
    updatedAt: Date;
    teacher: Teacher;
    school: School;
    class?: Class;
  }
  
  export interface Assignment {
    id: string;
    teacherId: string;
    schoolId: string;
    classId: string;
    title: string;
    description: string;
    dueDate: Date;
    status: AssignmentStatus;
    createdAt: Date;
    updatedAt: Date;
    teacher: Teacher;
    school: School;
    class: Class;
  }