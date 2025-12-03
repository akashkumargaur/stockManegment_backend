"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Error-handling middleware
const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    // Send the error response
    res.status(statusCode).json({
        success: false,
        message: message,
    });
};
exports.default = errorMiddleware;
