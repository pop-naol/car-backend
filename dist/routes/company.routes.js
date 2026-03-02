"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const company_service_1 = require("../services/company.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
// All company routes require authentication
router.use(auth_1.authenticate);
// Validation schemas
const createCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    subscriptionTier: zod_1.z.string().optional(),
});
const updateCompanySchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    subscriptionTier: zod_1.z.string().optional(),
});
// POST /companies - Create company (Super Admin only)
router.post('/', (0, rbac_1.requireRole)('SUPER_ADMIN'), async (req, res) => {
    try {
        const data = createCompanySchema.parse(req.body);
        const company = await company_service_1.CompanyService.createCompany(data, req.user.userId);
        res.status(201).json({
            message: 'Company created successfully',
            company,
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
        console.error('Create company error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating company',
            },
        });
    }
});
// GET /companies - List all companies (Super Admin only)
router.get('/', (0, rbac_1.requireRole)('SUPER_ADMIN'), async (_req, res) => {
    try {
        const companies = await company_service_1.CompanyService.getAllCompanies();
        res.json({ companies });
    }
    catch (error) {
        console.error('Get companies error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching companies',
            },
        });
    }
});
// GET /companies/:id - Get company by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Super Admin can view any company, others can only view their own
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view your own company',
                },
            });
        }
        const company = await company_service_1.CompanyService.getCompanyById(id);
        res.json({ company });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'COMPANY_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'COMPANY_NOT_FOUND',
                    message: 'Company not found',
                },
            });
        }
        console.error('Get company error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching company',
            },
        });
    }
});
// PATCH /companies/:id - Update company (Super Admin only)
router.patch('/:id', (0, rbac_1.requireRole)('SUPER_ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateCompanySchema.parse(req.body);
        const company = await company_service_1.CompanyService.updateCompany(id, data, req.user.userId);
        res.json({
            message: 'Company updated successfully',
            company,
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
        if (error instanceof Error && error.message === 'COMPANY_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'COMPANY_NOT_FOUND',
                    message: 'Company not found',
                },
            });
        }
        console.error('Update company error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating company',
            },
        });
    }
});
// PATCH /companies/:id/suspend - Suspend company (Super Admin only)
router.patch('/:id/suspend', (0, rbac_1.requireRole)('SUPER_ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const company = await company_service_1.CompanyService.suspendCompany(id, req.user.userId);
        res.json({
            message: 'Company suspended successfully',
            company,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'COMPANY_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'COMPANY_NOT_FOUND',
                    message: 'Company not found',
                },
            });
        }
        console.error('Suspend company error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while suspending company',
            },
        });
    }
});
// PATCH /companies/:id/activate - Activate company (Super Admin only)
router.patch('/:id/activate', (0, rbac_1.requireRole)('SUPER_ADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const company = await company_service_1.CompanyService.activateCompany(id, req.user.userId);
        res.json({
            message: 'Company activated successfully',
            company,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'COMPANY_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'COMPANY_NOT_FOUND',
                    message: 'Company not found',
                },
            });
        }
        console.error('Activate company error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while activating company',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=company.routes.js.map