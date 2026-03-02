interface CreateCompanyInput {
    name: string;
    subscriptionTier?: string;
}
interface UpdateCompanyInput {
    name?: string;
    subscriptionTier?: string;
}
export declare class CompanyService {
    static createCompany(data: CreateCompanyInput, userId: string): Promise<{
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    }>;
    static getAllCompanies(): Promise<({
        _count: {
            branches: number;
            users: number;
            vehicles: number;
            customers: number;
        };
    } & {
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    })[]>;
    static getCompanyById(id: string): Promise<{
        _count: {
            users: number;
            vehicles: number;
            customers: number;
            drivers: number;
        };
        branches: {
            id: string;
            company_id: string;
            created_at: Date;
            name: string;
            email: string;
            is_active: boolean;
            updated_at: Date;
            address: string;
            phone: string;
        }[];
    } & {
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    }>;
    static updateCompany(id: string, data: UpdateCompanyInput, userId: string): Promise<{
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    }>;
    static suspendCompany(id: string, userId: string): Promise<{
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    }>;
    static activateCompany(id: string, userId: string): Promise<{
        id: string;
        created_at: Date;
        name: string;
        is_active: boolean;
        updated_at: Date;
        subscription_tier: string;
    }>;
}
export {};
//# sourceMappingURL=company.service.d.ts.map