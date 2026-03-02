"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
class FinancialService {
    static async createExpense(data, userId) {
        const expense = await prisma_1.default.expense.create({
            data: {
                company_id: data.companyId,
                vehicle_id: data.vehicleId,
                amount: data.amount,
                type: data.type,
                description: data.description,
                date: data.date,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Expense',
            entityId: expense.id,
            newValues: expense,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return expense;
    }
    static async getExpenses(filters) {
        const where = {};
        if (filters?.companyId)
            where.company_id = filters.companyId;
        if (filters?.vehicleId)
            where.vehicle_id = filters.vehicleId;
        if (filters?.type)
            where.type = filters.type;
        if (filters?.startDate || filters?.endDate) {
            where.date = {};
            if (filters.startDate)
                where.date.gte = filters.startDate;
            if (filters.endDate)
                where.date.lte = filters.endDate;
        }
        return prisma_1.default.expense.findMany({
            where,
            orderBy: { date: 'desc' },
        });
    }
    static async createInvoice(data, userId) {
        const rental = await prisma_1.default.rental.findUnique({
            where: { id: data.rentalId },
        });
        if (!rental)
            throw new Error('RENTAL_NOT_FOUND');
        const invoice = await prisma_1.default.invoice.create({
            data: {
                company_id: data.companyId,
                rental_id: data.rentalId,
                invoice_number: `INV-${Date.now()}`,
                subtotal: data.subtotal,
                tax_amount: data.taxAmount,
                total_amount: data.totalAmount,
                payment_status: 'PENDING',
            },
            include: {
                rental: {
                    select: {
                        id: true,
                        customer_id: true,
                        start_date: true,
                        end_date: true,
                    },
                },
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Invoice',
            entityId: invoice.id,
            newValues: invoice,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return invoice;
    }
    static async getInvoices(filters) {
        const where = {};
        if (filters?.companyId)
            where.company_id = filters.companyId;
        if (filters?.status)
            where.payment_status = filters.status;
        if (filters?.customerId) {
            where.rental = {
                customer_id: filters.customerId,
            };
        }
        return prisma_1.default.invoice.findMany({
            where,
            include: {
                rental: {
                    select: {
                        id: true,
                        customer_id: true,
                        vehicle_id: true,
                        start_date: true,
                        end_date: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async markInvoicePaid(invoiceId, paymentMethod, userId, companyId) {
        const invoice = await prisma_1.default.invoice.findUnique({
            where: { id: invoiceId },
        });
        if (!invoice)
            throw new Error('INVOICE_NOT_FOUND');
        const updatedInvoice = await prisma_1.default.invoice.update({
            where: { id: invoiceId },
            data: {
                payment_status: 'PAID',
                paid_at: new Date(),
                payment_method: paymentMethod,
            },
        });
        if (invoice.payment_status !== 'PAID') {
            await prisma_1.default.revenue.create({
                data: {
                    company_id: invoice.company_id,
                    rental_id: invoice.rental_id,
                    type: 'INVOICE_PAYMENT',
                    amount: invoice.total_amount,
                    date: new Date(),
                    description: `Payment received for invoice ${invoice.invoice_number}`,
                },
            });
        }
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'MARK_PAID',
            entityType: 'Invoice',
            entityId: invoice.id,
            oldValues: { payment_status: invoice.payment_status },
            newValues: { payment_status: 'PAID', payment_method: paymentMethod },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return updatedInvoice;
    }
    static async getTransactions(filters) {
        const revenueWhere = {};
        const expenseWhere = {};
        const invoiceWhere = {};
        if (filters?.companyId) {
            revenueWhere.company_id = filters.companyId;
            expenseWhere.company_id = filters.companyId;
            invoiceWhere.company_id = filters.companyId;
        }
        if (filters?.startDate || filters?.endDate) {
            revenueWhere.date = {};
            expenseWhere.date = {};
            invoiceWhere.created_at = {};
            if (filters.startDate) {
                revenueWhere.date.gte = filters.startDate;
                expenseWhere.date.gte = filters.startDate;
                invoiceWhere.created_at.gte = filters.startDate;
            }
            if (filters.endDate) {
                revenueWhere.date.lte = filters.endDate;
                expenseWhere.date.lte = filters.endDate;
                invoiceWhere.created_at.lte = filters.endDate;
            }
        }
        const [revenues, expenses, invoices] = await Promise.all([
            prisma_1.default.revenue.findMany({ where: revenueWhere }),
            prisma_1.default.expense.findMany({ where: expenseWhere }),
            prisma_1.default.invoice.findMany({ where: invoiceWhere }),
        ]);
        const normalized = [
            ...revenues.map((item) => ({
                id: `REV-${item.id}`,
                date: item.date,
                source: 'REVENUE',
                type: item.type,
                direction: 'IN',
                amount: Number(item.amount),
                description: item.description || '',
            })),
            ...expenses.map((item) => ({
                id: `EXP-${item.id}`,
                date: item.date,
                source: 'EXPENSE',
                type: item.type,
                direction: 'OUT',
                amount: Number(item.amount),
                description: item.description || '',
            })),
            ...invoices.map((item) => ({
                id: `INV-${item.id}`,
                date: item.created_at,
                source: 'INVOICE',
                type: item.payment_status,
                direction: 'IN',
                amount: Number(item.total_amount),
                description: `Invoice ${item.invoice_number}`,
            })),
        ];
        return normalized.sort((a, b) => b.date.getTime() - a.date.getTime());
    }
    static async getDailyReport(companyId, date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        const [revenue, expenses] = await Promise.all([
            prisma_1.default.revenue.aggregate({
                where: {
                    company_id: companyId,
                    date: { gte: startOfDay, lte: endOfDay },
                },
                _sum: { amount: true },
            }),
            prisma_1.default.expense.aggregate({
                where: {
                    company_id: companyId,
                    date: { gte: startOfDay, lte: endOfDay },
                },
                _sum: { amount: true },
            }),
        ]);
        const totalRevenue = Number(revenue._sum.amount || 0);
        const totalExpenses = Number(expenses._sum.amount || 0);
        return {
            date,
            totalRevenue,
            totalExpenses,
            profit: totalRevenue - totalExpenses,
        };
    }
    static async getMonthlyReport(companyId, year, month) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999);
        const [revenue, expenses] = await Promise.all([
            prisma_1.default.revenue.aggregate({
                where: {
                    company_id: companyId,
                    date: { gte: startDate, lte: endDate },
                },
                _sum: { amount: true },
            }),
            prisma_1.default.expense.aggregate({
                where: {
                    company_id: companyId,
                    date: { gte: startDate, lte: endDate },
                },
                _sum: { amount: true },
            }),
        ]);
        const totalRevenue = Number(revenue._sum.amount || 0);
        const totalExpenses = Number(expenses._sum.amount || 0);
        const expensesByType = await prisma_1.default.expense.groupBy({
            by: ['type'],
            where: {
                company_id: companyId,
                date: { gte: startDate, lte: endDate },
            },
            _sum: { amount: true },
        });
        return {
            year,
            month,
            totalRevenue,
            totalExpenses,
            profit: totalRevenue - totalExpenses,
            expensesByType,
        };
    }
    static async getProfitLossReport(filters) {
        const [revenue, expenses] = await Promise.all([
            prisma_1.default.revenue.aggregate({
                where: {
                    company_id: filters.companyId,
                    date: { gte: filters.startDate, lte: filters.endDate },
                },
                _sum: { amount: true },
            }),
            prisma_1.default.expense.aggregate({
                where: {
                    company_id: filters.companyId,
                    vehicle_id: filters.vehicleId,
                    date: { gte: filters.startDate, lte: filters.endDate },
                },
                _sum: { amount: true },
            }),
        ]);
        const totalRevenue = Number(revenue._sum.amount || 0);
        const totalExpenses = Number(expenses._sum.amount || 0);
        const netProfit = totalRevenue - totalExpenses;
        return {
            startDate: filters.startDate,
            endDate: filters.endDate,
            totalRevenue,
            totalExpenses,
            netProfit,
            profitMargin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0,
        };
    }
    static async getRevenueByBranch(companyId, startDate, endDate) {
        const revenues = await prisma_1.default.revenue.findMany({
            where: {
                company_id: companyId,
                date: { gte: startDate, lte: endDate },
            },
            select: {
                amount: true,
                type: true,
            },
        });
        const total = revenues.reduce((sum, item) => sum + Number(item.amount), 0);
        return [{ branchId: 'ALL', branchName: 'All Branches', revenue: total }];
    }
    static async getRevenueByVehicle(companyId, startDate, endDate) {
        const rentals = await prisma_1.default.rental.findMany({
            where: {
                company_id: companyId,
                end_date: { gte: startDate, lte: endDate },
            },
            include: {
                vehicle: {
                    select: {
                        id: true,
                        brand: true,
                        model: true,
                        plate_number: true,
                    },
                },
            },
        });
        const grouped = {};
        for (const rental of rentals) {
            const vehicleId = rental.vehicle_id;
            const vehicleInfo = `${rental.vehicle.brand} ${rental.vehicle.model} (${rental.vehicle.plate_number})`;
            if (!grouped[vehicleId]) {
                grouped[vehicleId] = { vehicleInfo, revenue: 0, trips: 0 };
            }
            grouped[vehicleId].revenue += Number(rental.total_cost);
            grouped[vehicleId].trips += 1;
        }
        return Object.entries(grouped)
            .map(([vehicleId, item]) => ({
            vehicleId,
            vehicleInfo: item.vehicleInfo,
            revenue: item.revenue,
            trips: item.trips,
            averagePerTrip: item.trips > 0 ? item.revenue / item.trips : 0,
        }))
            .sort((a, b) => b.revenue - a.revenue);
    }
}
exports.FinancialService = FinancialService;
//# sourceMappingURL=financial.service.js.map