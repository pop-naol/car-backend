"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantContext = void 0;
const client_1 = require("@prisma/client");
const async_hooks_1 = require("async_hooks");
// Context storage for tenant isolation
exports.tenantContext = new async_hooks_1.AsyncLocalStorage();
// Models that require tenant filtering
const TENANT_MODELS = [
    'branch',
    'vehicle',
    'customer',
    'driver',
    'booking',
    'rental',
    'revenue',
    'expense',
    'invoice',
    'maintenanceLog',
    'document',
    'notification',
];
// Create Prisma client instance
const prismaClientSingleton = () => {
    const prisma = new client_1.PrismaClient();
    // Middleware for automatic company_id injection
    prisma.$use(async (params, next) => {
        const context = exports.tenantContext.getStore();
        const companyId = context?.companyId;
        const role = context?.role;
        // Skip tenant filtering for Super Admin or if no company context
        if (role === 'SUPER_ADMIN' || !companyId) {
            return next(params);
        }
        // Check if this model requires tenant filtering
        if (params.model && TENANT_MODELS.includes(params.model)) {
            // Read operations - filter by company_id
            if (params.action === 'findMany' || params.action === 'findFirst') {
                params.args = params.args || {};
                params.args.where = {
                    ...params.args.where,
                    company_id: companyId,
                };
            }
            // Single read operations
            if (params.action === 'findUnique' || params.action === 'findUniqueOrThrow') {
                params.args = params.args || {};
                params.args.where = {
                    ...params.args.where,
                    company_id: companyId,
                };
            }
            // Count operations
            if (params.action === 'count') {
                params.args = params.args || {};
                params.args.where = {
                    ...params.args.where,
                    company_id: companyId,
                };
            }
            // Create operations - inject company_id
            if (params.action === 'create') {
                params.args = params.args || {};
                params.args.data = {
                    ...params.args.data,
                    company_id: companyId,
                };
            }
            // Create many operations
            if (params.action === 'createMany') {
                params.args = params.args || {};
                if (Array.isArray(params.args.data)) {
                    params.args.data = params.args.data.map((item) => ({
                        ...item,
                        company_id: companyId,
                    }));
                }
            }
            // Update operations - ensure company_id matches
            if (params.action === 'update' || params.action === 'updateMany') {
                params.args = params.args || {};
                params.args.where = {
                    ...params.args.where,
                    company_id: companyId,
                };
            }
            // Delete operations - ensure company_id matches
            if (params.action === 'delete' || params.action === 'deleteMany') {
                params.args = params.args || {};
                params.args.where = {
                    ...params.args.where,
                    company_id: companyId,
                };
            }
        }
        return next(params);
    });
    return prisma;
};
const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();
exports.default = prisma;
if (process.env.NODE_ENV !== 'production')
    globalThis.prismaGlobal = prisma;
//# sourceMappingURL=prisma.js.map