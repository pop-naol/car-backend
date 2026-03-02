"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeeService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const password_1 = require("../utils/password");
const audit_service_1 = require("./audit.service");
class EmployeeService {
    static async createEmployee(data, createdBy) {
        // Check if email already exists
        const existingUser = await prisma_1.default.user.findUnique({
            where: { email: data.email },
        });
        if (existingUser) {
            throw new Error('EMAIL_ALREADY_EXISTS');
        }
        // Prevent privilege escalation - only Super Admin can create Company Managers
        if (data.role === 'COMPANY_MANAGER') {
            const creator = await prisma_1.default.user.findUnique({
                where: { id: createdBy },
            });
            if (creator?.role !== 'SUPER_ADMIN') {
                throw new Error('INSUFFICIENT_PRIVILEGES');
            }
        }
        const hashedPassword = await (0, password_1.hashPassword)(data.password);
        const employee = await prisma_1.default.user.create({
            data: {
                company_id: data.companyId,
                branch_id: data.branchId,
                email: data.email,
                password: hashedPassword,
                first_name: data.firstName,
                last_name: data.lastName,
                role: data.role,
            },
        });
        await audit_service_1.AuditService.log({
            userId: createdBy,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'User',
            entityId: employee.id,
            newValues: { ...employee, password: '[REDACTED]' },
            ipAddress: 'system',
            userAgent: 'system',
        });
        const { password, ...employeeWithoutPassword } = employee;
        return employeeWithoutPassword;
    }
    static async getEmployees(companyId, filters) {
        const where = {
            company_id: companyId,
            branch_id: filters?.branchId,
            role: {
                in: ['EMPLOYEE', 'COMPANY_MANAGER'],
            },
        };
        if (filters?.role && ['EMPLOYEE', 'COMPANY_MANAGER'].includes(filters.role)) {
            where.role = filters.role;
        }
        return prisma_1.default.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                branch_id: true,
                is_active: true,
                last_login: true,
                created_at: true,
                branch: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async getEmployeeById(id) {
        const employee = await prisma_1.default.user.findUnique({
            where: { id },
            select: {
                id: true,
                company_id: true,
                branch_id: true,
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                is_active: true,
                last_login: true,
                created_at: true,
                updated_at: true,
                branch: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                company: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        if (!employee) {
            throw new Error('EMPLOYEE_NOT_FOUND');
        }
        return employee;
    }
    static async updateEmployee(id, data, updatedBy, companyId) {
        const oldEmployee = await prisma_1.default.user.findUnique({
            where: { id },
        });
        if (!oldEmployee) {
            throw new Error('EMPLOYEE_NOT_FOUND');
        }
        // Prevent privilege escalation
        if (data.role === 'COMPANY_MANAGER') {
            const updater = await prisma_1.default.user.findUnique({
                where: { id: updatedBy },
            });
            if (updater?.role !== 'SUPER_ADMIN') {
                throw new Error('INSUFFICIENT_PRIVILEGES');
            }
        }
        const employee = await prisma_1.default.user.update({
            where: { id },
            data: {
                branch_id: data.branchId,
                first_name: data.firstName,
                last_name: data.lastName,
                role: data.role,
            },
            select: {
                id: true,
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                branch_id: true,
                is_active: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId: updatedBy,
            companyId,
            action: 'UPDATE',
            entityType: 'User',
            entityId: employee.id,
            oldValues: { ...oldEmployee, password: '[REDACTED]' },
            newValues: employee,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return employee;
    }
    static async activateEmployee(id, activatedBy, companyId) {
        const employee = await prisma_1.default.user.update({
            where: { id },
            data: { is_active: true },
        });
        await audit_service_1.AuditService.log({
            userId: activatedBy,
            companyId,
            action: 'UPDATE',
            entityType: 'User',
            entityId: employee.id,
            oldValues: { is_active: false },
            newValues: { is_active: true },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Employee activated successfully' };
    }
    static async deactivateEmployee(id, deactivatedBy, companyId) {
        const employee = await prisma_1.default.user.update({
            where: { id },
            data: { is_active: false },
        });
        await audit_service_1.AuditService.log({
            userId: deactivatedBy,
            companyId,
            action: 'UPDATE',
            entityType: 'User',
            entityId: employee.id,
            oldValues: { is_active: true },
            newValues: { is_active: false },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Employee deactivated successfully' };
    }
    static async resetPassword(id, newPassword, resetBy, companyId) {
        const hashedPassword = await (0, password_1.hashPassword)(newPassword);
        await prisma_1.default.user.update({
            where: { id },
            data: { password: hashedPassword },
        });
        await audit_service_1.AuditService.log({
            userId: resetBy,
            companyId,
            action: 'UPDATE',
            entityType: 'User',
            entityId: id,
            oldValues: { password: '[REDACTED]' },
            newValues: { password: '[REDACTED]' },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Password reset successfully' };
    }
    static async deleteEmployee(id, deletedBy, companyId) {
        const employee = await prisma_1.default.user.findUnique({
            where: { id },
        });
        if (!employee) {
            throw new Error('EMPLOYEE_NOT_FOUND');
        }
        if (employee.company_id !== companyId) {
            throw new Error('FORBIDDEN');
        }
        await prisma_1.default.user.update({
            where: { id },
            data: {
                is_active: false,
            },
        });
        await audit_service_1.AuditService.log({
            userId: deletedBy,
            companyId,
            action: 'DELETE',
            entityType: 'User',
            entityId: id,
            oldValues: employee,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Employee deleted successfully' };
    }
}
exports.EmployeeService = EmployeeService;
//# sourceMappingURL=employee.service.js.map