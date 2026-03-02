export declare class ValidationUtils {
    static validateVIN(vin: string): boolean;
    static validatePlateNumber(plateNumber: string): boolean;
    static validateEmail(email: string): boolean;
    static validatePhone(phone: string): boolean;
    static validateDateRange(startDate: Date, endDate: Date): boolean;
    static validateNonNegative(value: number): boolean;
    static validatePositive(value: number): boolean;
    static validateRequired(value: any): boolean;
    static validateLength(value: string, min: number, max: number): boolean;
    static validateYear(year: number): boolean;
    static validatePercentage(value: number): boolean;
    static validateRating(rating: number): boolean;
    static validateUUID(uuid: string): boolean;
    static validateVehicleData(data: any): {
        valid: boolean;
        errors: string[];
    };
    static validateCustomerData(data: any): {
        valid: boolean;
        errors: string[];
    };
}
//# sourceMappingURL=validation.d.ts.map