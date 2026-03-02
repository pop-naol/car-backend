interface StartRentalInput {
    bookingId: string;
    startOdometer: number;
    startFuel: number;
    contractUrl?: string;
}
interface EndRentalInput {
    endOdometer: number;
    endFuel: number;
    damageNotes?: string;
    damageCost?: number;
}
export declare class RentalService {
    private static attachCreatedByToRentals;
    static startRental(data: StartRentalInput, userId: string, companyId: string): Promise<{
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
        customer: {
            id: string;
            company_id: string;
            created_at: Date;
            email: string;
            first_name: string;
            last_name: string;
            updated_at: Date;
            address: string;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            date_of_birth: Date;
            id_number: string | null;
            is_blacklisted: boolean;
            loyalty_level: string;
            risk_score: number;
            total_spending: import("@prisma/client/runtime/library").Decimal;
        };
        driver: {
            id: string;
            company_id: string;
            created_at: Date;
            first_name: string;
            last_name: string;
            is_active: boolean;
            updated_at: Date;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            total_trips: number;
            average_rating: import("@prisma/client/runtime/library").Decimal;
            on_time_percentage: import("@prisma/client/runtime/library").Decimal;
            incidents_count: number;
            performance_score: import("@prisma/client/runtime/library").Decimal;
        } | null;
        booking: {
            id: string;
            company_id: string;
            created_at: Date;
            updated_at: Date;
            status: import(".prisma/client").$Enums.BookingStatus;
            vehicle_id: string;
            customer_id: string;
            driver_id: string | null;
            start_date: Date;
            end_date: Date;
            estimated_cost: import("@prisma/client/runtime/library").Decimal;
            discount_code: string | null;
            discount_amount: import("@prisma/client/runtime/library").Decimal;
            notes: string | null;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    }>;
    static endRental(rentalId: string, data: EndRentalInput, userId: string, companyId: string): Promise<{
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
        customer: {
            id: string;
            company_id: string;
            created_at: Date;
            email: string;
            first_name: string;
            last_name: string;
            updated_at: Date;
            address: string;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            date_of_birth: Date;
            id_number: string | null;
            is_blacklisted: boolean;
            loyalty_level: string;
            risk_score: number;
            total_spending: import("@prisma/client/runtime/library").Decimal;
        };
        driver: {
            id: string;
            company_id: string;
            created_at: Date;
            first_name: string;
            last_name: string;
            is_active: boolean;
            updated_at: Date;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            total_trips: number;
            average_rating: import("@prisma/client/runtime/library").Decimal;
            on_time_percentage: import("@prisma/client/runtime/library").Decimal;
            incidents_count: number;
            performance_score: import("@prisma/client/runtime/library").Decimal;
        } | null;
        booking: {
            id: string;
            company_id: string;
            created_at: Date;
            updated_at: Date;
            status: import(".prisma/client").$Enums.BookingStatus;
            vehicle_id: string;
            customer_id: string;
            driver_id: string | null;
            start_date: Date;
            end_date: Date;
            estimated_cost: import("@prisma/client/runtime/library").Decimal;
            discount_code: string | null;
            discount_amount: import("@prisma/client/runtime/library").Decimal;
            notes: string | null;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    }>;
    static getRentals(filters?: {
        companyId?: string;
        customerId?: string;
        vehicleId?: string;
        status?: string;
        driverId?: string;
    }): Promise<({
        vehicle: {
            year: number;
            id: string;
            plate_number: string;
            brand: string;
            model: string;
        };
        customer: {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
            phone: string;
        };
        driver: {
            id: string;
            first_name: string;
            last_name: string;
            phone: string;
        } | null;
        booking: {
            id: string;
            start_date: Date;
            end_date: Date;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    } & {
        created_by: {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
            role: import(".prisma/client").$Enums.Role;
        } | null;
    })[]>;
    static getRentalById(id: string): Promise<{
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
        customer: {
            id: string;
            company_id: string;
            created_at: Date;
            email: string;
            first_name: string;
            last_name: string;
            updated_at: Date;
            address: string;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            date_of_birth: Date;
            id_number: string | null;
            is_blacklisted: boolean;
            loyalty_level: string;
            risk_score: number;
            total_spending: import("@prisma/client/runtime/library").Decimal;
        };
        driver: {
            id: string;
            company_id: string;
            created_at: Date;
            first_name: string;
            last_name: string;
            is_active: boolean;
            updated_at: Date;
            phone: string;
            deleted_at: Date | null;
            license_number: string;
            license_expiry: Date;
            total_trips: number;
            average_rating: import("@prisma/client/runtime/library").Decimal;
            on_time_percentage: import("@prisma/client/runtime/library").Decimal;
            incidents_count: number;
            performance_score: import("@prisma/client/runtime/library").Decimal;
        } | null;
        booking: {
            services: {
                id: string;
                name: string;
                booking_id: string;
                price: import("@prisma/client/runtime/library").Decimal;
            }[];
        } & {
            id: string;
            company_id: string;
            created_at: Date;
            updated_at: Date;
            status: import(".prisma/client").$Enums.BookingStatus;
            vehicle_id: string;
            customer_id: string;
            driver_id: string | null;
            start_date: Date;
            end_date: Date;
            estimated_cost: import("@prisma/client/runtime/library").Decimal;
            discount_code: string | null;
            discount_amount: import("@prisma/client/runtime/library").Decimal;
            notes: string | null;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    } & {
        created_by: {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
            role: import(".prisma/client").$Enums.Role;
        } | null;
    }>;
    static getActiveRentals(companyId: string): Promise<({
        vehicle: {
            plate_number: string;
            brand: string;
            model: string;
        };
        customer: {
            first_name: string;
            last_name: string;
            phone: string;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    })[]>;
    static getOverdueRentals(companyId: string): Promise<({
        vehicle: {
            plate_number: string;
            brand: string;
            model: string;
        };
        customer: {
            email: string;
            first_name: string;
            last_name: string;
            phone: string;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        updated_at: Date;
        status: string;
        vehicle_id: string;
        booking_id: string;
        customer_id: string;
        driver_id: string | null;
        start_date: Date;
        end_date: Date;
        actual_return_date: Date | null;
        start_odometer: number;
        end_odometer: number | null;
        start_fuel: number;
        end_fuel: number | null;
        base_cost: import("@prisma/client/runtime/library").Decimal;
        late_fee: import("@prisma/client/runtime/library").Decimal;
        mileage_fee: import("@prisma/client/runtime/library").Decimal;
        damage_cost: import("@prisma/client/runtime/library").Decimal;
        total_cost: import("@prisma/client/runtime/library").Decimal;
    })[]>;
}
export {};
//# sourceMappingURL=rental.service.d.ts.map