interface CreateExpenseInput {
    companyId: string;
    vehicleId?: string;
    amount: number;
    type: string;
    description: string;
    date: Date;
}
interface CreateInvoiceInput {
    companyId: string;
    rentalId: string;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
}
interface FinancialReportFilters {
    companyId: string;
    startDate: Date;
    endDate: Date;
    vehicleId?: string;
}
export declare class FinancialService {
    static createExpense(data: CreateExpenseInput, userId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string | null;
        amount: import("@prisma/client/runtime/library").Decimal;
        description: string | null;
    }>;
    static getExpenses(filters?: {
        companyId?: string;
        vehicleId?: string;
        type?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string | null;
        amount: import("@prisma/client/runtime/library").Decimal;
        description: string | null;
    }[]>;
    static createInvoice(data: CreateInvoiceInput, userId: string): Promise<{
        rental: {
            id: string;
            customer_id: string;
            start_date: Date;
            end_date: Date;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        rental_id: string;
        invoice_number: string;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        tax_amount: import("@prisma/client/runtime/library").Decimal;
        total_amount: import("@prisma/client/runtime/library").Decimal;
        payment_status: string;
        payment_method: string | null;
        paid_at: Date | null;
    }>;
    static getInvoices(filters?: {
        companyId?: string;
        customerId?: string;
        status?: string;
    }): Promise<({
        rental: {
            id: string;
            vehicle_id: string;
            customer_id: string;
            start_date: Date;
            end_date: Date;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        rental_id: string;
        invoice_number: string;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        tax_amount: import("@prisma/client/runtime/library").Decimal;
        total_amount: import("@prisma/client/runtime/library").Decimal;
        payment_status: string;
        payment_method: string | null;
        paid_at: Date | null;
    })[]>;
    static markInvoicePaid(invoiceId: string, paymentMethod: string, userId: string, companyId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        rental_id: string;
        invoice_number: string;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        tax_amount: import("@prisma/client/runtime/library").Decimal;
        total_amount: import("@prisma/client/runtime/library").Decimal;
        payment_status: string;
        payment_method: string | null;
        paid_at: Date | null;
    }>;
    static getTransactions(filters?: {
        companyId?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        id: string;
        date: Date;
        source: string;
        type: string;
        direction: string;
        amount: number;
        description: string;
    }[]>;
    static getDailyReport(companyId: string, date: Date): Promise<{
        date: Date;
        totalRevenue: number;
        totalExpenses: number;
        profit: number;
    }>;
    static getMonthlyReport(companyId: string, year: number, month: number): Promise<{
        year: number;
        month: number;
        totalRevenue: number;
        totalExpenses: number;
        profit: number;
        expensesByType: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.ExpenseGroupByOutputType, "type"[]> & {
            _sum: {
                amount: import("@prisma/client/runtime/library").Decimal | null;
            };
        })[];
    }>;
    static getProfitLossReport(filters: FinancialReportFilters): Promise<{
        startDate: Date;
        endDate: Date;
        totalRevenue: number;
        totalExpenses: number;
        netProfit: number;
        profitMargin: number;
    }>;
    static getRevenueByBranch(companyId: string, startDate: Date, endDate: Date): Promise<{
        branchId: string;
        branchName: string;
        revenue: number;
    }[]>;
    static getRevenueByVehicle(companyId: string, startDate: Date, endDate: Date): Promise<{
        vehicleId: string;
        vehicleInfo: string;
        revenue: number;
        trips: number;
        averagePerTrip: number;
    }[]>;
}
export {};
//# sourceMappingURL=financial.service.d.ts.map