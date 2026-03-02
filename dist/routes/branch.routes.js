"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const branch_service_1 = require("../services/branch.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
// All branch routes require authentication
router.use(auth_1.authenticate);
// Validation schemas
const createBranchSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    name: zod_1.z.string().min(1),
    address: zod_1.z.string().min(1),
    phone: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
});
const updateBranchSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    address: zod_1.z.string().min(1).optional(),
    phone: zod_1.z.string().min(1).optional(),
    email: zod_1.z.string().email().optional(),
    isActive: zod_1.z.boolean().optional(),
});
// POST /branches - Create branch
router.post('/', (0, rbac_1.requirePermission)('branch:create'), async (req, res) => {
    try {
        const data = createBranchSchema.parse(req.body);
        // Ensure user can only create branches for their company (unless Super Admin)
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create branches for your own company',
                },
            });
        }
        const branch = await branch_service_1.BranchService.createBranch(data, req.user.userId);
        res.status(201).json({
            message: 'Branch created successfully',
            branch,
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
        console.error('Create branch error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating branch',
            },
        });
    }
});
// GET /branches - List branches
router.get('/', (0, rbac_1.requirePermission)('branch:read'), async (req, res) => {
    try {
        // Super Admin can see all branches, others see only their company's branches
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const branches = await branch_service_1.BranchService.getBranches(companyId);
        res.json({ branches });
    }
    catch (error) {
        console.error('Get branches error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching branches',
            },
        });
    }
});
// GET /branches/:id - Get branch by ID
router.get('/:id', (0, rbac_1.requirePermission)('branch:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const branch = await branch_service_1.BranchService.getBranchById(id);
        // Check if user has access to this branch
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== branch.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view branches from your own company',
                },
            });
        }
        res.json({ branch });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'BRANCH_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'BRANCH_NOT_FOUND',
                    message: 'Branch not found',
                },
            });
        }
        console.error('Get branch error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching branch',
            },
        });
    }
});
// PATCH /branches/:id - Update branch
router.patch('/:id', (0, rbac_1.requirePermission)('branch:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateBranchSchema.parse(req.body);
        const branch = await branch_service_1.BranchService.updateBranch(id, data, req.user.userId, req.user.companyId);
        res.json({
            message: 'Branch updated successfully',
            branch,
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
        if (error instanceof Error && error.message === 'BRANCH_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'BRANCH_NOT_FOUND',
                    message: 'Branch not found',
                },
            });
        }
        console.error('Update branch error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating branch',
            },
        });
    }
});
// DELETE /branches/:id - Delete branch
router.delete('/:id', (0, rbac_1.requirePermission)('branch:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const branch = await branch_service_1.BranchService.deleteBranch(id, req.user.userId, req.user.companyId);
        res.json({
            message: 'Branch deleted successfully',
            branch,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'BRANCH_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'BRANCH_NOT_FOUND',
                        message: 'Branch not found',
                    },
                });
            }
            if (error.message === 'BRANCH_HAS_ACTIVE_RENTALS') {
                return res.status(409).json({
                    error: {
                        code: 'BRANCH_HAS_ACTIVE_RENTALS',
                        message: 'Cannot delete branch with active rentals',
                    },
                });
            }
            if (error.message === 'BRANCH_HAS_DEPENDENCIES') {
                return res.status(409).json({
                    error: {
                        code: 'BRANCH_HAS_DEPENDENCIES',
                        message: 'Cannot delete branch with assigned vehicles or employees',
                    },
                });
            }
            if (error.message === 'FORBIDDEN') {
                return res.status(403).json({
                    error: {
                        code: 'FORBIDDEN',
                        message: 'You can only delete branches from your own company',
                    },
                });
            }
        }
        console.error('Delete branch error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting branch',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=branch.routes.js.map