import { Request, Response, NextFunction } from 'express';
export declare function rateLimit(options: {
    windowMs: number;
    max: number;
    message?: string;
}): (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
export declare const apiLimiter: (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
export declare const authLimiter: (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
export declare const strictLimiter: (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
//# sourceMappingURL=rateLimit.d.ts.map