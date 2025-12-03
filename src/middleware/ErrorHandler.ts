import { Request, Response, NextFunction } from 'express';
import ErrorHandler from '../lib/errorHandler'; // Adjust the path as needed

// Error-handling middleware
const errorMiddleware = (err: ErrorHandler, req: Request, res: Response, next: any) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Send the error response
    res.status(statusCode).json({
        success: false,
        message: message,
    });
};

export default errorMiddleware;
