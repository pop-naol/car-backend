"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const employee_service_1 = require("../services/employee.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createEmployeeSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    branchId: zod_1.z.string().uuid().optional(),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    firstName: zod_1.z.string().min(1),
    lastName: zod_1.z.string().min(1),
    role: zod_1.z.enum(['EMPLOYEE', 'COMPANY_MANAGER']),
});
const updateEmployeeSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid().optional(),
    firstName: zod_1.z.string().min(1).optional(),
    lastName: zod_1.z.string().min(1).optional(),
    role: zod_1.z.enum(['EMPLOYEE', 'COMPANY_MANAGER']).optional(),
});
const resetPasswordSchema = zod_1.z.object({
    newPassword: zod_1.z.string().min(8),
});
// POST /employees - Create employee
router.post('/', (0, rbac_1.requirePermission)('employee:create'), async (req, res) => {
    try {
        const data = createEmployeeSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create employees for your own company',
                },
            });
        }
        const employee = await employee_service_1.EmployeeService.createEmployee(data, req.user.userId);
        res.status(201).json({
            message: 'Employee created successfully',
            employee,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        if (error instanceof Error && error.message === 'EMAIL_ALREADY_EXISTS') {
            return res.status(409).json({
                error: {
                    code: 'EMAIL_ALREADY_EXISTS',
                    message: 'Email already exists',
                },
            });
        }
        if (error instanceof Error && error.message === 'INSUFFICIENT_PRIVILEGES') {
            return res.status(403).json({
                error: {
                    code: 'INSUFFICIENT_PRIVILEGES',
                    message: 'Only Super Admin can create Company Managers',
                },
            });
        }
        console.error('Create employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating employee',
            },
        });
    }
});
// GET /employees - List employees
router.get('/', (0, rbac_1.requirePermission)('employee:read'), async (req, res) => {
    try {
        const { branchId, role } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN'
            ? req.query.companyId
            : req.user.companyId;
        const employees = await employee_service_1.EmployeeService.getEmployees(companyId, {
            branchId: branchId,
            role: role,
        });
        res.json({ employees });
    }
    catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching employees',
            },
        });
    }
});
// GET /employees/:id - Get employee by ID
router.get('/:id', (0, rbac_1.requirePermission)('employee:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await employee_service_1.EmployeeService.getEmployeeById(id);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== employee.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view employees from your own company',
                },
            });
        }
        res.json({ employee });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'EMPLOYEE_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'EMPLOYEE_NOT_FOUND',
                    message: 'Employee not found',
                },
            });
        }
        console.error('Get employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching employee',
            },
        });
    }
});
// PATCH /employees/:id - Update employee
router.patch('/:id', (0, rbac_1.requirePermission)('employee:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateEmployeeSchema.parse(req.body);
        const employee = await employee_service_1.EmployeeService.updateEmployee(id, data, req.user.userId, req.user.companyId);
        res.json({
            message: 'Employee updated successfully',
            employee,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        if (error instanceof Error && error.message === 'EMPLOYEE_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'EMPLOYEE_NOT_FOUND',
                    message: 'Employee not found',
                },
            });
        }
        if (error instanceof Error && error.message === 'INSUFFICIENT_PRIVILEGES') {
            return res.status(403).json({
                error: {
                    code: 'INSUFFICIENT_PRIVILEGES',
                    message: 'Only Super Admin can promote to Company Manager',
                },
            });
        }
        console.error('Update employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating employee',
            },
        });
    }
});
// PATCH /employees/:id/activate - Activate employee
router.patch('/:id/activate', (0, rbac_1.requirePermission)('employee:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await employee_service_1.EmployeeService.activateEmployee(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        console.error('Activate employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while activating employee',
            },
        });
    }
});
// PATCH /employees/:id/deactivate - Deactivate employee
router.patch('/:id/deactivate', (0, rbac_1.requirePermission)('employee:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await employee_service_1.EmployeeService.deactivateEmployee(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        console.error('Deactivate employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deactivating employee',
            },
        });
    }
});
// POST /employees/:id/reset-password - Reset employee password
router.post('/:id/reset-password', (0, rbac_1.requirePermission)('employee:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = resetPasswordSchema.parse(req.body);
        const result = await employee_service_1.EmployeeService.resetPassword(id, newPassword, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        console.error('Reset password error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while resetting password',
            },
        });
    }
});
// DELETE /employees/:id - Delete employee
router.delete('/:id', (0, rbac_1.requirePermission)('employee:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await employee_service_1.EmployeeService.deleteEmployee(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'EMPLOYEE_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'EMPLOYEE_NOT_FOUND',
                        message: 'Employee not found',
                    },
                });
            }
            if (error.message === 'FORBIDDEN') {
                return res.status(403).json({
                    error: {
                        code: 'FORBIDDEN',
                        message: 'You can only delete employees from your own company',
                    },
                });
            }
        }
        console.error('Delete employee error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting employee',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=employee.routes.js.map