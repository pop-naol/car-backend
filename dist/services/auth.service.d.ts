interface RegisterInput {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'SUPER_ADMIN' | 'COMPANY_MANAGER' | 'EMPLOYEE' | 'DRIVER' | 'CUSTOMER';
    companyId?: string;
    branchId?: string;
}
interface LoginInput {
    email: string;
    password: string;
    ipAddress: string;
    userAgent: string;
}
export declare class AuthService {
    static register(data: RegisterInput): Promise<{
        id: string;
        company_id: string | null;
        created_at: Date;
        email: string;
        branch_id: string | null;
        first_name: string;
        last_name: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    static login(data: LoginInput): Promise<{
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.Role;
            companyId: string | null;
            branchId: string | null;
        };
        accessToken: string;
        refreshToken: string;
    }>;
}
export {};
//# sourceMappingURL=auth.service.d.ts.map