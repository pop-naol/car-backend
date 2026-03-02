interface CreateDriverInput {
    companyId: string;
    firstName: string;
    lastName: string;
    phone: string;
    licenseNumber: string;
    licenseExpiry: Date;
    email: string;
    password: string;
    dateOfBirth?: Date;
    address?: string;
    photoUrl?: string;
    status?: 'ACTIVE' | 'ON_TRIP' | 'INACTIVE';
}
interface UpdateDriverInput {
    firstName?: string;
    lastName?: string;
    phone?: string;
    licenseNumber?: string;
    licenseExpiry?: Date;
    email?: string;
    password?: string;
    dateOfBirth?: string;
    address?: string;
    photoUrl?: string;
    status?: 'ACTIVE' | 'ON_TRIP' | 'INACTIVE';
    isActive?: boolean;
}
interface RateDriverInput {
    rentalId: string;
    rating: number;
    onTime: boolean;
}
export declare class DriverService {
    private static readonly DRIVER_PHOTO_ENTITY_TYPE;
    private static readonly DRIVER_PHOTO_TYPE;
    private static readonly DRIVER_UPLOAD_DIR;
    private static getExtensionFromMime;
    private static persistPhotoIfDataUrl;
    private static normalizePhotoUrl;
    private static upsertDriverPhoto;
    private static attachPhotosToDrivers;
    private static attachPhotoToDriver;
    private static attachStatusToDrivers;
    private static attachStatusToDriver;
    static createDriver(data: CreateDriverInput, userId: string): Promise<{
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
    } & {
        photo_url: string | null;
    } & {
        email: string | null;
        status: string;
    }>;
    static getDrivers(filters?: {
        companyId?: string;
        isActive?: boolean;
        search?: string;
    }): Promise<({
        _count: {
            rentals: number;
        };
    } & {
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
    } & {
        photo_url: string | null;
    } & {
        email: string | null;
        status: string;
    })[]>;
    static getDriverById(id: string): Promise<{
        company: {
            id: string;
            name: string;
        };
        _count: {
            rentals: number;
        };
        rentals: ({
            vehicle: {
                plate_number: string;
                brand: string;
                model: string;
            };
            customer: {
                first_name: string;
                last_name: string;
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
    } & {
        photo_url: string | null;
    } & {
        email: string | null;
        status: string;
    }>;
    static updateDriver(id: string, data: UpdateDriverInput, userId: string, companyId: string): Promise<{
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
    } & {
        photo_url: string | null;
    } & {
        email: string | null;
        status: string;
    }>;
    static rateDriver(driverId: string, data: RateDriverInput, userId: string, companyId: string): Promise<{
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
    }>;
    static recordIncident(driverId: string, userId: string, companyId: string): Promise<{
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
    }>;
    static getDriverPerformanceRanking(companyId: string): Promise<{
        id: string;
        first_name: string;
        last_name: string;
        total_trips: number;
        average_rating: import("@prisma/client/runtime/library").Decimal;
        incidents_count: number;
        performance_score: import("@prisma/client/runtime/library").Decimal;
    }[]>;
    static canDrive(driverId: string): Promise<{
        canDrive: boolean;
        reason?: string;
    }>;
    static deleteDriver(id: string, userId: string, companyId: string): Promise<{
        message: string;
    }>;
    static restoreDriver(id: string, userId: string, companyId: string): Promise<{
        message: string;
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
        };
    }>;
}
export {};
//# sourceMappingURL=driver.service.d.ts.map