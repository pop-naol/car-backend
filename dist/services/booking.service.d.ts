import { BookingStatus } from '@prisma/client';
type PickupLocationType = 'OFFICE' | 'BRANCH_A' | 'CUSTOM';
interface CreateBookingInput {
    companyId: string;
    customerId: string;
    vehicleId: string;
    branchId?: string;
    startDate: Date;
    endDate: Date;
    driverId?: string;
    estimatedCost: number;
    discountCode?: string;
    discountAmount?: number;
    notes?: string;
    pickupLocationType?: PickupLocationType;
    pickupLocationLabel?: string;
    dropoffLocation?: string;
}
interface UpdateBookingInput {
    startDate?: Date;
    endDate?: Date;
    driverId?: string;
    estimatedCost?: number;
    discountCode?: string;
    discountAmount?: number;
    notes?: string;
    pickupLocationType?: PickupLocationType;
    pickupLocationLabel?: string;
    dropoffLocation?: string;
}
interface AddServiceInput {
    serviceType: string;
    serviceName: string;
    price: number;
}
export declare class BookingService {
    private static parseNotesPayload;
    private static buildNotesPayload;
    private static enrichBooking;
    private static buildDriverTaskMessage;
    private static notifyDriverIfAssigned;
    private static attachCreatedByToBookings;
    static checkAvailability(vehicleId: string, startDate: Date, endDate: Date, excludeBookingId?: string): Promise<{
        available: boolean;
        conflictingBookings?: unknown[];
    }>;
    static createBooking(data: CreateBookingInput, userId: string): Promise<{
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
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    }>;
    static getBookings(filters?: {
        companyId?: string;
        branchId?: string;
        customerId?: string;
        vehicleId?: string;
        status?: BookingStatus;
        startDate?: Date;
        endDate?: Date;
        driverId?: string;
    }): Promise<({
        vehicle: {
            year: number;
            id: string;
            branch_id: string;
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
    } & {
        created_by: {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
            role: import(".prisma/client").$Enums.Role;
        } | null;
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    })[]>;
    static getBookingById(id: string): Promise<{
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
    } & {
        created_by: {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
            role: import(".prisma/client").$Enums.Role;
        } | null;
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    }>;
    static updateBooking(id: string, data: UpdateBookingInput, userId: string, companyId: string): Promise<{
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
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    }>;
    static confirmBooking(id: string, userId: string, companyId: string): Promise<{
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
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    }>;
    static cancelBooking(id: string, userId: string, companyId: string): Promise<{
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
    } & {
        notes: string | null;
        pickup_location_type: PickupLocationType | null;
        pickup_location_label: string | null;
        dropoff_location: string | null;
    }>;
    static addService(bookingId: string, data: AddServiceInput, userId: string, companyId: string): Promise<{
        id: string;
        name: string;
        booking_id: string;
        price: import("@prisma/client/runtime/library").Decimal;
    }>;
    static removeService(serviceId: string, userId: string, companyId: string): Promise<{
        message: string;
    }>;
    static getOverdueBookings(companyId: string): Promise<({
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
    })[]>;
}
export {};
//# sourceMappingURL=booking.service.d.ts.map