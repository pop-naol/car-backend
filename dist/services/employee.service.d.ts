interface CreateEmployeeInput {
    companyId: string;
    branchId?: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'EMPLOYEE' | 'COMPANY_MANAGER';
}
interface UpdateEmployeeInput {
    branchId?: string;
    firstName?: string;
    lastName?: string;
    role?: 'EMPLOYEE' | 'COMPANY_MANAGER';
}
export declare class EmployeeService {
    static createEmployee(data: CreateEmployeeInput, createdBy: string): Promise<{
        id: string;
        company_id: string | null;
        created_at: Date;
        email: string;
        branch_id: string | null;
        first_name: string;
        last_name: string;
        role: import(".prisma/client").$Enums.Role;
        is_active: boolean;
        last_login: Date | null;
        updated_at: Date;
    }>;
    static getEmployees(companyId?: string, filters?: {
        branchId?: string;
        role?: string;
    }): Promise<{
        branch: {
            id: string;
            name: string;
        } | null;
        id: string;
        created_at: Date;
        email: string;
        branch_id: string | null;
        first_name: string;
        last_name: string;
        role: import(".prisma/client").$Enums.Role;
        is_active: boolean;
        last_login: Date | null;
    }[]>;
    static getEmployeeById(id: string): Promise<{
        branch: {
            id: string;
            name: string;
        } | null;
        id: string;
        company_id: string | null;
        created_at: Date;
        email: string;
        branch_id: string | null;
        first_name: string;
        last_name: string;
        role: import(".prisma/client").$Enums.Role;
        is_active: boolean;
        last_login: Date | null;
        updated_at: Date;
        company: {
            id: string;
            name: string;
        } | null;
    }>;
    static updateEmployee(id: string, data: UpdateEmployeeInput, updatedBy: string, companyId: string): Promise<{
        id: string;
        email: string;
        branch_id: string | null;
        first_name: string;
        last_name: string;
        role: import(".prisma/client").$Enums.Role;
        is_active: boolean;
    }>;
    static activateEmployee(id: string, activatedBy: string, companyId: string): Promise<{
        message: string;
    }>;
    static deactivateEmployee(id: string, deactivatedBy: string, companyId: string): Promise<{
        message: string;
    }>;
    static resetPassword(id: string, newPassword: string, resetBy: string, companyId: string): Promise<{
        message: string;
    }>;
    static deleteEmployee(id: string, deletedBy: string, companyId: string): Promise<{
        message: string;
    }>;
}
export {};
//# sourceMappingURL=employee.service.d.ts.map