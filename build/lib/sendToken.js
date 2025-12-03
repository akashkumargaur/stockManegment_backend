"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendToken = void 0;
const sendToken = (res, token, user, message, vendors, products, statusCode = 200) => {
    const option = {
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        httpOnly: true,
        // secure:true,
        sameSite: true,
    };
    res.status(statusCode).cookie("Authorization", `Bearer ${token}`, option).json({
        success: true,
        message,
        token,
        user,
        vendors,
        products
    });
};
exports.sendToken = sendToken;
