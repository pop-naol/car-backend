import { VehicleStatus } from '@prisma/client';
interface CreateVehicleInput {
    companyId: string;
    branchId: string;
    vin: string;
    plateNumber: string;
    brand: string;
    model: string;
    year: number;
    fuelType: string;
    transmission: string;
    dailyRate: number;
    weeklyRate: number;
    monthlyRate: number;
    currentOdometer?: number;
    currentFuel?: number;
    purchaseCost?: number;
}
interface UpdateVehicleInput {
    branchId?: string;
    plateNumber?: string;
    brand?: string;
    model?: string;
    year?: number;
    fuelType?: string;
    transmission?: string;
    dailyRate?: number;
    weeklyRate?: number;
    monthlyRate?: number;
    currentOdometer?: number;
    currentFuel?: number;
    purchaseCost?: number;
}
export declare class VehicleService {
    static createVehicle(data: CreateVehicleInput, userId: string): Promise<{
        branch: {
            id: string;
            name: string;
        };
    } & {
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
    }>;
    static getVehicles(filters?: {
        companyId?: string;
        branchId?: string;
        status?: VehicleStatus;
        search?: string;
    }): Promise<({
        branch: {
            id: string;
            name: string;
        };
        _count: {
            bookings: number;
            rentals: number;
            maintenance_logs: number;
        };
    } & {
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
    })[]>;
    static getVehicleById(id: string): Promise<{
        branch: {
            id: string;
            company_id: string;
            created_at: Date;
            name: string;
            email: string;
            is_active: boolean;
            updated_at: Date;
            address: string;
            phone: string;
        };
        company: {
            id: string;
            name: string;
        };
        _count: {
            bookings: number;
            rentals: number;
        };
        maintenance_logs: {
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
    } & {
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
    }>;
    static updateVehicle(id: string, data: UpdateVehicleInput, userId: string, companyId: string): Promise<{
        branch: {
            id: string;
            company_id: string;
            created_at: Date;
            name: string;
            email: string;
            is_active: boolean;
            updated_at: Date;
            address: string;
            phone: string;
        };
    } & {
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
    }>;
    static updateVehicleStatus(id: string, status: VehicleStatus, userId: string, companyId: string): Promise<{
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
    }>;
    static transferVehicle(id: string, toBranchId: string, userId: string, companyId: string): Promise<{
        branch: {
            id: string;
            company_id: string;
            created_at: Date;
            name: string;
            email: string;
            is_active: boolean;
            updated_at: Date;
            address: string;
            phone: string;
        };
    } & {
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
    }>;
    static deleteVehicle(id: string, userId: string, companyId: string): Promise<{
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
    }>;
    static calculateVehicleProfit(vehicleId: string, startDate: Date, endDate: Date): Promise<{
        vehicleId: string;
        startDate: Date;
        endDate: Date;
        totalRevenue: number | import("@prisma/client/runtime/library").Decimal;
        totalExpenses: number | import("@prisma/client/runtime/library").Decimal;
        profit: number;
    }>;
}
export {};
//# sourceMappingURL=vehicle.service.d.ts.map