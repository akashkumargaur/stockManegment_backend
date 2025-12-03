import { Request, Response } from 'express';
export declare const getDashboardData: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getAttendanceData: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getStudentData: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getClassData: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getAllTeachers: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getTeacher: (req: Request, res: Response, next: any) => Promise<any>;
export declare const getStudent: (req: Request, res: Response, next: any) => Promise<any>;
declare const _default: {
    createClass: (req: any, res: any, next: any) => void;
    createNotice: (req: any, res: any, next: any) => void;
    assignTask: (req: any, res: any, next: any) => void;
    getAllTeachers: (req: Request, res: Response, next: any) => Promise<any>;
    getDashboardData: (req: Request, res: Response, next: any) => Promise<any>;
    getStudentData: (req: Request, res: Response, next: any) => Promise<any>;
    getTeacher: (req: Request, res: Response, next: any) => Promise<any>;
    getStudent: (req: Request, res: Response, next: any) => Promise<any>;
    getTeacherTimetable: (req: any, res: any, next: any) => void;
    checkTeacherTimetableconflicts: (req: any, res: any, next: any) => void;
    saveTeacherTimetable: (req: any, res: any, next: any) => void;
};
export default _default;
//# sourceMappingURL=schoolControllers.d.ts.map