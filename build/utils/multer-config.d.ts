export declare const uploadSingle: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const uploadMultiple: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const uploadFields: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
declare global {
    namespace Express {
        interface Request {
            file?: Multer.File;
            files?: {
                [fieldname: string]: Multer.File[];
            } | Multer.File[];
        }
    }
}
//# sourceMappingURL=multer-config.d.ts.map