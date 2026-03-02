"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
class BranchService {
    static async createBranch(data, userId) {
        const branch = await prisma_1.default.branch.create({
            data: {
                company_id: data.companyId,
                name: data.name,
                address: data.address,
                phone: data.phone,
                email: data.email,
                is_active: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Branch',
            entityId: branch.id,
            newValues: branch,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return branch;
    }
    static async getBranches(companyId) {
        return prisma_1.default.branch.findMany({
            where: companyId ? { company_id: companyId } : undefined,
            include: {
                company: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        vehicles: true,
                        employees: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async getBranchById(id) {
        const branch = await prisma_1.default.branch.findUnique({
            where: { id },
            include: {
                company: true,
                _count: {
                    select: {
                        vehicles: true,
                        employees: true,
                    },
                },
            },
        });
        if (!branch) {
            throw new Error('BRANCH_NOT_FOUND');
        }
        return branch;
    }
    static async updateBranch(id, data, userId, companyId) {
        const oldBranch = await prisma_1.default.branch.findUnique({ where: { id } });
        if (!oldBranch) {
            throw new Error('BRANCH_NOT_FOUND');
        }
        const branch = await prisma_1.default.branch.update({
            where: { id },
            data: {
                name: data.name,
                address: data.address,
                phone: data.phone,
                email: data.email,
                is_active: data.isActive,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'UPDATE',
            entityType: 'Branch',
            entityId: branch.id,
            oldValues: oldBranch,
            newValues: branch,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return branch;
    }
    static async deleteBranch(id, userId, companyId) {
        const branch = await prisma_1.default.branch.findUnique({
            where: { id },
        });
        if (!branch) {
            throw new Error('BRANCH_NOT_FOUND');
        }
        if (branch.company_id !== companyId) {
            throw new Error('FORBIDDEN');
        }
        // Check if branch has active rentals
        const activeRentals = await prisma_1.default.rental.count({
            where: {
                vehicle: {
                    branch_id: id,
                },
                status: 'ACTIVE',
            },
        });
        if (activeRentals > 0) {
            throw new Error('BRANCH_HAS_ACTIVE_RENTALS');
        }
        const vehicleCount = await prisma_1.default.vehicle.count({
            where: { branch_id: id },
        });
        const employeeCount = await prisma_1.default.user.count({
            where: { branch_id: id },
        });
        if (vehicleCount > 0 || employeeCount > 0) {
            throw new Error('BRANCH_HAS_DEPENDENCIES');
        }
        const deletedBranch = await prisma_1.default.branch.delete({
            where: { id: branch.id },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'DELETE',
            entityType: 'Branch',
            entityId: deletedBranch.id,
            oldValues: branch,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return deletedBranch;
    }
}
exports.BranchService = BranchService;
//# sourceMappingURL=branch.service.js.map