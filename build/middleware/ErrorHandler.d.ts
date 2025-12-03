import { Request, Response } from 'express';
import ErrorHandler from '../lib/errorHandler';
declare const errorMiddleware: (err: ErrorHandler, req: Request, res: Response, next: any) => void;
export default errorMiddleware;
//# sourceMappingURL=ErrorHandler.d.ts.map