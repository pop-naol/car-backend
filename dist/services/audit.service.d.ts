import { Request } from 'express';
interface AuditLogData {
    userId: string;
    companyId?: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress: string;
    userAgent: string;
}
export declare class AuditService {
    static log(data: AuditLogData): Promise<void>;
    static logFromRequest(req: Request, action: string, entityType: string, entityId: string, oldValues?: Record<string, any>, newValues?: Record<string, any>): Promise<void>;
    static logLogin(userId: string, email: string, success: boolean, ipAddress: string, userAgent: string): Promise<void>;
}
export {};
//# sourceMappingURL=audit.service.d.ts.map