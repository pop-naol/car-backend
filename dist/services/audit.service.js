"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class AuditService {
    static async log(data) {
        try {
            await prisma_1.default.auditLog.create({
                data: {
                    user_id: data.userId,
                    company_id: data.companyId,
                    action: data.action,
                    entity_type: data.entityType,
                    entity_id: data.entityId,
                    old_values: data.oldValues || null,
                    new_values: data.newValues || null,
                    ip_address: data.ipAddress,
                    user_agent: data.userAgent,
                },
            });
        }
        catch (error) {
            // Log error but don't fail the request
            console.error('Failed to create audit log:', error);
        }
    }
    static async logFromRequest(req, action, entityType, entityId, oldValues, newValues) {
        if (!req.user)
            return;
        const ipAddress = req.headers['x-forwarded-for']?.split(',')[0] ||
            req.socket.remoteAddress ||
            'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';
        await this.log({
            userId: req.user.userId,
            companyId: req.user.companyId,
            action,
            entityType,
            entityId,
            oldValues,
            newValues,
            ipAddress,
            userAgent,
        });
    }
    static async logLogin(userId, email, success, ipAddress, userAgent) {
        await prisma_1.default.auditLog.create({
            data: {
                user_id: userId,
                action: success ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED',
                entity_type: 'User',
                entity_id: userId,
                new_values: { email },
                ip_address: ipAddress,
                user_agent: userAgent,
            },
        });
    }
}
exports.AuditService = AuditService;
//# sourceMappingURL=audit.service.js.map