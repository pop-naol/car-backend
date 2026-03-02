interface CreateBranchInput {
    companyId: string;
    name: string;
    address: string;
    phone: string;
    email: string;
}
interface UpdateBranchInput {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    isActive?: boolean;
}
export declare class BranchService {
    static createBranch(data: CreateBranchInput, userId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        name: string;
        email: string;
        is_active: boolean;
        updated_at: Date;
        address: string;
        phone: string;
    }>;
    static getBranches(companyId?: string): Promise<({
        company: {
            id: string;
            name: string;
        };
        _count: {
            vehicles: number;
            employees: number;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        name: string;
        email: string;
        is_active: boolean;
        updated_at: Date;
        address: string;
        phone: string;
    })[]>;
    static getBranchById(id: string): Promise<{
        company: {
            id: string;
            created_at: Date;
            name: string;
            is_active: boolean;
            updated_at: Date;
            subscription_tier: string;
        };
        _count: {
            vehicles: number;
            employees: number;
        };
    } & {
        id: string;
        company_id: string;
        created_at: Date;
        name: string;
        email: string;
        is_active: boolean;
        updated_at: Date;
        address: string;
        phone: string;
    }>;
    static updateBranch(id: string, data: UpdateBranchInput, userId: string, companyId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        name: string;
        email: string;
        is_active: boolean;
        updated_at: Date;
        address: string;
        phone: string;
    }>;
    static deleteBranch(id: string, userId: string, companyId: string): Promise<{
        id: string;
        company_id: string;
        created_at: Date;
        name: string;
        email: string;
        is_active: boolean;
        updated_at: Date;
        address: string;
        phone: string;
    }>;
}
export {};
//# sourceMappingURL=branch.service.d.ts.map