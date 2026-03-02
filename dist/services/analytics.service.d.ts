export declare class AnalyticsService {
    static getDashboardMetrics(companyId: string): Promise<{
        totalFleet: number;
        activeRentals: number;
        revenueToday: number;
        revenueMonth: number;
        revenueYear: number;
        fleetUtilization: number;
        overdueRentals: number;
    }>;
    static getGlobalDashboard(): Promise<{
        totalCompanies: number;
        activeCompanies: number;
        totalRevenue: number;
        totalExpenses: number;
        profit: number;
        companies: {
            id: string;
            name: string;
            isActive: boolean;
            vehicleCount: number;
            userCount: number;
            branchCount: number;
        }[];
    }>;
    static getAverageRentalDuration(companyId: string): Promise<number>;
    static getRevenueGrowthRate(companyId: string): Promise<number>;
    static getVehicleROI(vehicleId: string): Promise<{
        vehicleId: string;
        purchaseCost: number;
        totalRevenue: number;
        totalExpenses: number;
        profit: number;
        roi: number;
    } | null>;
}
//# sourceMappingURL=analytics.service.d.ts.map