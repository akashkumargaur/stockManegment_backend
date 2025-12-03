import { Response } from "express";

export const sendToken=(res:Response,token:string,user:any,message:string,vendors:any,products:any,statusCode=200)=>{
    const option={
        expires: new Date(Date.now()+30*24*60*60*1000),
        httpOnly:true,
        // secure:true,
        sameSite:true,
    }
    res.status(statusCode).cookie("Authorization",`Bearer ${token}`,option).json({
        success:true,
        message,
        token,
        user,
        vendors,
        products
    })
};