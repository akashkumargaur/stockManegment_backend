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
exports.authorizeQUALITY_CONTROL = exports.authorizePDI_LINE = exports.authorizePRODUCTION = exports.authorizeSTORE = exports.authorizeINWARDING = exports.authorizeWarehouseAdmin = exports.authorizeAdmin = exports.isAuthenticated = void 0;
const errorHandler_1 = __importDefault(require("../lib/errorHandler"));
const catchAsyncError_1 = require("./catchAsyncError");
const JWT_1 = __importDefault(require("../lib/JWT"));
const userControllers_1 = require("../controllers/userControllers");
exports.isAuthenticated = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const authHeader = req.headers.authorization;
    const { Authorization } = req.cookies;
    // console.log("header", authHeader?.split("Bearer ")[1])
    // console.log(req.cookies)
    if (!Authorization && !authHeader) {
        return next(new errorHandler_1.default("login first to access this page hello", 401));
    }
    // Get token from either header or cookie
    const token = Authorization ?
        Authorization.split("Bearer ")[1] :
        authHeader === null || authHeader === void 0 ? void 0 : authHeader.split("Bearer ")[1];
    if (!token) {
        return next(new errorHandler_1.default("Invalid Token Format", 401));
    }
    // console.log(token);
    const JWTtoken = JWT_1.default.decodeToken(token);
    if (!JWTtoken) {
        return next(new errorHandler_1.default("Invaild Token", 401));
    }
    // console.log(JWTtoken);
    const user = yield (0, userControllers_1.getUserById)(JWTtoken === null || JWTtoken === void 0 ? void 0 : JWTtoken.id);
    if (!user) {
        return next(new errorHandler_1.default("NO User Found", 401));
    }
    // console.log(user);
    req.user = user;
    // console.log(req.user);
    next();
}));
exports.authorizeAdmin = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    // console.log(req.user);
    if (req.user.role != "ADMIN") {
        return next(new errorHandler_1.default(`${req.user.role} is not allowed to visit this page`, 403));
    }
    next();
}));
exports.authorizeWarehouseAdmin = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "WAREHOUSE_ADMIN") {
        return next(new errorHandler_1.default(`${req.user.role} is not allowed to visit this page`, 403));
    }
    next();
}));
exports.authorizeINWARDING = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "INWARDING" || req.user.role != "ADMIN") {
        return next(new errorHandler_1.default(`you are not allowed till to access this right now`, 403));
    }
    next();
}));
exports.authorizeSTORE = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "STORE") {
        return next(new errorHandler_1.default(`you are not allowed till to access this right now`, 403));
    }
    // const teacher=await getteacherById(req.user?.id);
    // if(!teacher){
    //     return next(new ErrorHandler("something went wrong",401))
    // }
    // req.user.teacher=teacher;
    next();
}));
exports.authorizePRODUCTION = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "PRODUCTION") {
        return next(new errorHandler_1.default(`ou are not allowed till to access this right now`, 403));
    }
    next();
}));
exports.authorizePDI_LINE = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "PDI_LINE") {
        return next(new errorHandler_1.default(`ou are not allowed till to access this right now`, 403));
    }
    next();
}));
exports.authorizeQUALITY_CONTROL = (0, catchAsyncError_1.catchAsyncError)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (!req.user) {
        return next(new errorHandler_1.default("login first to access this page", 401));
    }
    if (req.user.role != "QUALITY_CONTROL") {
        return next(new errorHandler_1.default(`ou are not allowed till to access this right now`, 403));
    }
    next();
}));
