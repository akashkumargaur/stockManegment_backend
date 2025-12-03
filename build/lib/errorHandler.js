"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ErrorHandler extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        // Set the prototype explicitly, required when extending built-in classes
        Object.setPrototypeOf(this, ErrorHandler.prototype);
    }
}
exports.default = ErrorHandler;
