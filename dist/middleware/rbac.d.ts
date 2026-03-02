import { Request, Response, NextFunction } from 'express';
type Permission = string;
export declare const PERMISSIONS: Record<string, Permission[]>;
export declare function requirePermission(...permissions: Permission[]): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare function requireRole(...roles: string[]): (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export {};
//# sourceMappingURL=rbac.d.ts.map