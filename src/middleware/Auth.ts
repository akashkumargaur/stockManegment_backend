
import ErrorHandler from "../lib/errorHandler";
import { catchAsyncError } from "./catchAsyncError";
import { Request, Response } from 'express';
import JWTService from "../lib/JWT";
import {getUserById} from "../controllers/userControllers"
// import { getteacherById } from "../controllers/warehouseControllers";
import { Console } from "node:console";


export const isAuthenticated=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    const authHeader = req.headers.authorization;
    const {Authorization}=req.cookies;
    // console.log("header", authHeader?.split("Bearer ")[1])
    // console.log(req.cookies)
    if(!Authorization && !authHeader ){
        return next(new ErrorHandler("login first to access this page hello",401));
    }

 // Get token from either header or cookie
    const token = Authorization ? 
    Authorization.split("Bearer ")[1] : 
    authHeader?.split("Bearer ")[1];

    if (!token) {
        return next(new ErrorHandler("Invalid Token Format", 401));
    }
    
    // console.log(token);

    const JWTtoken=JWTService.decodeToken(token);
    if(!JWTtoken){
        return next(new ErrorHandler("Invaild Token",401));
    }
    // console.log(JWTtoken);

    const user = await getUserById(JWTtoken?.id);
    if(!user){
        return next(new ErrorHandler("NO User Found",401));
    }
    // console.log(user);
    

    req.user=user;
    // console.log(req.user);
    next();
});

export const authorizeAdmin=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    // console.log(req.user);
    if(req.user.role!="ADMIN"){
        return next(new ErrorHandler(`${req.user.role} is not allowed to visit this page`,403))
    }
    next();
});

export const authorizeWarehouseAdmin=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role!="WAREHOUSE_ADMIN"){
        return next(new ErrorHandler(`${req.user.role} is not allowed to visit this page`,403))
    }
    next();
});

export const authorizeINWARDING=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role !="INWARDING" || req.user.role !="ADMIN"){
        return next(new ErrorHandler(`you are not allowed till to access this right now`,403))
    }
    next();
});

export const authorizeSTORE=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role !="STORE"){
        return next(new ErrorHandler(`you are not allowed till to access this right now`,403))
    }

    // const teacher=await getteacherById(req.user?.id);
    // if(!teacher){
    //     return next(new ErrorHandler("something went wrong",401))
    // }
    // req.user.teacher=teacher;
    next();
});

export const authorizePRODUCTION=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role !="PRODUCTION" ){
        return next(new ErrorHandler(`ou are not allowed till to access this right now`,403))
    }
    next();
});
export const authorizePDI_LINE=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role !="PDI_LINE" ){
        return next(new ErrorHandler(`ou are not allowed till to access this right now`,403))
    }
    next();
});
export const authorizeQUALITY_CONTROL=catchAsyncError(async(req:Request,res:Response,next:any)=>{
    if(!req.user){
        return next(new ErrorHandler("login first to access this page",401))
    }
    if(req.user.role !="QUALITY_CONTROL" ){
        return next(new ErrorHandler(`ou are not allowed till to access this right now`,403))
    }
    next();
});