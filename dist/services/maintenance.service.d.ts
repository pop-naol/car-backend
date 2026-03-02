interface CreateMaintenanceLogInput {
    companyId: string;
    vehicleId: string;
    type: string;
    description: string;
    cost: number;
    date: Date;
    performedBy?: string;
    nextMaintenanceDate?: Date;
    nextMaintenanceOdometer?: number;
}
interface UpdateMaintenanceLogInput {
    type?: string;
    description?: string;
    cost?: number;
    date?: Date;
    performedBy?: string;
    nextMaintenanceDate?: Date;
    nextMaintenanceOdometer?: number;
}
export declare class MaintenanceService {
    static createMaintenanceLog(data: CreateMaintenanceLogInput, userId: string): Promise<{
        vehicle: {
            plate_number: string;
            brand: string;
            model: string;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string;
        description: string;
        cost: import("@prisma/client/runtime/library").Decimal;
        performed_by: string | null;
        next_maintenance_date: Date | null;
        next_maintenance_odometer: number | null;
    }>;
    static getMaintenanceLogs(filters?: {
        companyId?: string;
        vehicleId?: string;
        type?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<({
        vehicle: {
            id: string;
            plate_number: string;
            brand: string;
            model: string;
            current_odometer: number;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string;
        description: string;
        cost: import("@prisma/client/runtime/library").Decimal;
        performed_by: string | null;
        next_maintenance_date: Date | null;
        next_maintenance_odometer: number | null;
    })[]>;
    static getMaintenanceLogById(id: string): Promise<{
        vehicle: {
            year: number;
            id: string;
            company_id: string;
            created_at: Date;
            branch_id: string;
            updated_at: Date;
            status: import(".prisma/client").$Enums.VehicleStatus;
            vin: string;
            plate_number: string;
            brand: string;
            model: string;
            fuel_type: string;
            transmission: string;
            daily_rate: import("@prisma/client/runtime/library").Decimal;
            weekly_rate: import("@prisma/client/runtime/library").Decimal;
            monthly_rate: import("@prisma/client/runtime/library").Decimal;
            current_odometer: number;
            current_fuel: number;
            purchase_cost: import("@prisma/client/runtime/library").Decimal | null;
            deleted_at: Date | null;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string;
        description: string;
        cost: import("@prisma/client/runtime/library").Decimal;
        performed_by: string | null;
        next_maintenance_date: Date | null;
        next_maintenance_odometer: number | null;
    }>;
    static updateMaintenanceLog(id: string, data: UpdateMaintenanceLogInput, userId: string, companyId: string): Promise<{
        vehicle: {
            year: number;
            id: string;
            company_id: string;
            created_at: Date;
            branch_id: string;
            updated_at: Date;
            status: import(".prisma/client").$Enums.VehicleStatus;
            vin: string;
            plate_number: string;
            brand: string;
            model: string;
            fuel_type: string;
            transmission: string;
            daily_rate: import("@prisma/client/runtime/library").Decimal;
            weekly_rate: import("@prisma/client/runtime/library").Decimal;
            monthly_rate: import("@prisma/client/runtime/library").Decimal;
            current_odometer: number;
            current_fuel: number;
            purchase_cost: import("@prisma/client/runtime/library").Decimal | null;
            deleted_at: Date | null;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        type: string;
        date: Date;
        vehicle_id: string;
        description: string;
        cost: import("@prisma/client/runtime/library").Decimal;
        performed_by: string | null;
        next_maintenance_date: Date | null;
        next_maintenance_odometer: number | null;
    }>;
    static deleteMaintenanceLog(id: string, userId: string, companyId: string): Promise<{
        message: string;
    }>;
    static getUpcomingMaintenance(companyId: string): Promise<{
        byDate: ({
            vehicle: {
                plate_number: string;
                brand: string;
                model: string;
                current_odometer: number;
            };
        } & {
            id: string;
            company_id: string;
            created_at: Date;
            type: string;
            date: Date;
            vehicle_id: string;
            description: string;
            cost: import("@prisma/client/runtime/library").Decimal;
            performed_by: string | null;
            next_maintenance_date: Date | null;
            next_maintenance_odometer: number | null;
        })[];
        byOdometer: ({
            vehicle: {
                plate_number: string;
                brand: string;
                model: string;
                current_odometer: number;
            };
        } & {
            id: string;
            company_id: string;
            created_at: Date;
            type: string;
            date: Date;
            vehicle_id: string;
            description: string;
            cost: import("@prisma/client/runtime/library").Decimal;
            performed_by: string | null;
            next_maintenance_date: Date | null;
            next_maintenance_odometer: number | null;
        })[];
    }>;
    static getMaintenanceHistory(vehicleId: string): Promise<{
        logs: {
            id: string;
            company_id: string;
            created_at: Date;
            type: string;
            date: Date;
            vehicle_id: string;
            description: string;
            cost: import("@prisma/client/runtime/library").Decimal;
            performed_by: string | null;
            next_maintenance_date: Date | null;
            next_maintenance_odometer: number | null;
        }[];
        summary: {
            totalCost: number;
            maintenanceCount: number;
            averageCost: number;
        };
    }>;
    static getMaintenanceCostByVehicle(companyId: string, startDate: Date, endDate: Date): Promise<{
        vehicleId: string;
        vehicle: any;
        totalCost: number;
        maintenanceCount: number;
        averageCost: number;
    }[]>;
}
export {};
//# sourceMappingURL=maintenance.service.d.ts.map