"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
class CompanyService {
    static async createCompany(data, userId) {
        const company = await prisma_1.default.company.create({
            data: {
                name: data.name,
                subscription_tier: data.subscriptionTier || 'basic',
                is_active: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: company.id,
            action: 'CREATE',
            entityType: 'Company',
            entityId: company.id,
            newValues: company,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return company;
    }
    static async getAllCompanies() {
        return prisma_1.default.company.findMany({
            include: {
                _count: {
                    select: {
                        branches: true,
                        users: true,
                        vehicles: true,
                        customers: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async getCompanyById(id) {
        const company = await prisma_1.default.company.findUnique({
            where: { id },
            include: {
                branches: true,
                _count: {
                    select: {
                        users: true,
                        vehicles: true,
                        customers: true,
                        drivers: true,
                    },
                },
            },
        });
        if (!company) {
            throw new Error('COMPANY_NOT_FOUND');
        }
        return company;
    }
    static async updateCompany(id, data, userId) {
        const oldCompany = await prisma_1.default.company.findUnique({ where: { id } });
        if (!oldCompany) {
            throw new Error('COMPANY_NOT_FOUND');
        }
        const company = await prisma_1.default.company.update({
            where: { id },
            data: {
                name: data.name,
                subscription_tier: data.subscriptionTier,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: company.id,
            action: 'UPDATE',
            entityType: 'Company',
            entityId: company.id,
            oldValues: oldCompany,
            newValues: company,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return company;
    }
    static async suspendCompany(id, userId) {
        const oldCompany = await prisma_1.default.company.findUnique({ where: { id } });
        if (!oldCompany) {
            throw new Error('COMPANY_NOT_FOUND');
        }
        const company = await prisma_1.default.company.update({
            where: { id },
            data: { is_active: false },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: company.id,
            action: 'SUSPEND',
            entityType: 'Company',
            entityId: company.id,
            oldValues: { is_active: oldCompany.is_active },
            newValues: { is_active: false },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return company;
    }
    static async activateCompany(id, userId) {
        const oldCompany = await prisma_1.default.company.findUnique({ where: { id } });
        if (!oldCompany) {
            throw new Error('COMPANY_NOT_FOUND');
        }
        const company = await prisma_1.default.company.update({
            where: { id },
            data: { is_active: true },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: company.id,
            action: 'ACTIVATE',
            entityType: 'Company',
            entityId: company.id,
            oldValues: { is_active: oldCompany.is_active },
            newValues: { is_active: true },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return company;
    }
}
exports.CompanyService = CompanyService;
//# sourceMappingURL=company.service.js.map