"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const financial_service_1 = require("../services/financial.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createExpenseSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    vehicleId: zod_1.z.string().uuid().optional(),
    amount: zod_1.z.number().positive(),
    type: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    date: zod_1.z.string().datetime(),
});
const createInvoiceSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    rentalId: zod_1.z.string().uuid(),
    subtotal: zod_1.z.number().positive(),
    taxAmount: zod_1.z.number().nonnegative(),
    totalAmount: zod_1.z.number().positive(),
});
const markPaidSchema = zod_1.z.object({
    paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'BANK_TRANSFER', 'MOBILE', 'ONLINE']),
});
// POST /financial/expenses - Create expense
router.post('/expenses', (0, rbac_1.requirePermission)('financial:create'), async (req, res) => {
    try {
        const data = createExpenseSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create expenses for your own company',
                },
            });
        }
        const expense = await financial_service_1.FinancialService.createExpense({
            ...data,
            date: new Date(data.date),
        }, req.user.userId);
        res.status(201).json({
            message: 'Expense created successfully',
            expense,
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
        console.error('Create expense error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating expense',
            },
        });
    }
});
// GET /financial/expenses - List expenses
router.get('/expenses', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { vehicleId, type, startDate, endDate } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const expenses = await financial_service_1.FinancialService.getExpenses({
            companyId,
            vehicleId: vehicleId,
            type: type,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.json({ expenses });
    }
    catch (error) {
        console.error('Get expenses error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching expenses',
            },
        });
    }
});
// POST /financial/invoices - Create invoice
router.post('/invoices', (0, rbac_1.requirePermission)('financial:create'), async (req, res) => {
    try {
        const data = createInvoiceSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create invoices for your own company',
                },
            });
        }
        const invoice = await financial_service_1.FinancialService.createInvoice({
            companyId: data.companyId,
            rentalId: data.rentalId,
            subtotal: data.subtotal,
            taxAmount: data.taxAmount,
            totalAmount: data.totalAmount,
        }, req.user.userId);
        res.status(201).json({
            message: 'Invoice created successfully',
            invoice,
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
        console.error('Create invoice error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating invoice',
            },
        });
    }
});
// GET /financial/transactions - List all financial transactions
router.get('/transactions', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const transactions = await financial_service_1.FinancialService.getTransactions({
            companyId,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.json({ transactions });
    }
    catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching transactions',
            },
        });
    }
});
// GET /financial/invoices - List invoices
router.get('/invoices', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { customerId, status } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const invoices = await financial_service_1.FinancialService.getInvoices({
            companyId,
            customerId: customerId,
            status: status,
        });
        res.json({ invoices });
    }
    catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching invoices',
            },
        });
    }
});
// PATCH /financial/invoices/:id/mark-paid - Mark invoice as paid
router.patch('/invoices/:id/mark-paid', (0, rbac_1.requirePermission)('financial:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentMethod } = markPaidSchema.parse(req.body);
        const invoice = await financial_service_1.FinancialService.markInvoicePaid(id, paymentMethod, req.user.userId, req.user.companyId);
        res.json({
            message: 'Invoice marked as paid successfully',
            invoice,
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
        if (error instanceof Error && error.message === 'INVOICE_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'INVOICE_NOT_FOUND',
                    message: 'Invoice not found',
                },
            });
        }
        console.error('Mark invoice paid error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while marking invoice as paid',
            },
        });
    }
});
// GET /financial/reports/daily - Get daily report
router.get('/reports/daily', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Date parameter is required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await financial_service_1.FinancialService.getDailyReport(companyId, new Date(date));
        res.json({ report });
    }
    catch (error) {
        console.error('Get daily report error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating daily report',
            },
        });
    }
});
// GET /financial/reports/monthly - Get monthly report
router.get('/reports/monthly', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { year, month } = req.query;
        if (!year || !month) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Year and month parameters are required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await financial_service_1.FinancialService.getMonthlyReport(companyId, parseInt(year), parseInt(month));
        res.json({ report });
    }
    catch (error) {
        console.error('Get monthly report error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating monthly report',
            },
        });
    }
});
// GET /financial/reports/profit-loss - Get profit & loss report
router.get('/reports/profit-loss', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { startDate, endDate, vehicleId } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'startDate and endDate parameters are required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await financial_service_1.FinancialService.getProfitLossReport({
            companyId,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            vehicleId: vehicleId,
        });
        res.json({ report });
    }
    catch (error) {
        console.error('Get profit & loss report error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating profit & loss report',
            },
        });
    }
});
// GET /financial/reports/revenue-by-branch - Get revenue by branch
router.get('/reports/revenue-by-branch', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'startDate and endDate parameters are required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await financial_service_1.FinancialService.getRevenueByBranch(companyId, new Date(startDate), new Date(endDate));
        res.json({ report });
    }
    catch (error) {
        console.error('Get revenue by branch error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating revenue by branch report',
            },
        });
    }
});
// GET /financial/reports/revenue-by-vehicle - Get revenue by vehicle
router.get('/reports/revenue-by-vehicle', (0, rbac_1.requirePermission)('financial:read'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'startDate and endDate parameters are required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await financial_service_1.FinancialService.getRevenueByVehicle(companyId, new Date(startDate), new Date(endDate));
        res.json({ report });
    }
    catch (error) {
        console.error('Get revenue by vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while generating revenue by vehicle report',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=financial.routes.js.map