interface CreateCustomerInput {
    companyId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    licenseNumber: string;
    licenseExpiry: Date;
    dateOfBirth: Date;
    idNumber?: string;
}
interface UpdateCustomerInput {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: string;
    licenseNumber?: string;
    licenseExpiry?: Date;
    dateOfBirth?: Date;
    idNumber?: string;
    isBlacklisted?: boolean;
    loyaltyLevel?: string;
    riskScore?: number;
}
export declare class CustomerService {
    static createCustomer(data: CreateCustomerInput, userId: string): Promise<{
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
    }>;
    static getCustomers(filters?: {
        companyId?: string;
        isBlacklisted?: boolean;
        loyaltyLevel?: string;
        search?: string;
    }): Promise<({
        _count: {
            bookings: number;
            rentals: number;
        };
    } & {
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
    })[]>;
    static getCustomerById(id: string): Promise<{
        company: {
            id: string;
            name: string;
        };
        _count: {
            bookings: number;
            rentals: number;
        };
        bookings: ({
            vehicle: {
                plate_number: string;
                brand: string;
                model: string;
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
        })[];
        rentals: ({
            vehicle: {
                plate_number: string;
                brand: string;
                model: string;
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
        })[];
    } & {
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
    }>;
    static updateCustomer(id: string, data: UpdateCustomerInput, userId: string, companyId: string): Promise<{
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
    }>;
    static blacklistCustomer(id: string, userId: string, companyId: string): Promise<{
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
    }>;
    static removeBlacklist(id: string, userId: string, companyId: string): Promise<{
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
    }>;
    static updateLoyaltyLevel(id: string, loyaltyLevel: string, userId: string, companyId: string): Promise<{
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
    }>;
    static canRent(customerId: string): Promise<{
        canRent: boolean;
        reason?: string;
    }>;
    static deleteCustomer(id: string, userId: string, companyId: string): Promise<{
        message: string;
    }>;
    static restoreCustomer(id: string, userId: string, companyId: string): Promise<{
        message: string;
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
    }>;
}
export {};
//# sourceMappingURL=customer.service.d.ts.map