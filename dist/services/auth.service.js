"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const audit_service_1 = require("./audit.service");
class AuthService {
    static async register(data) {
        // Check if user already exists
        const existingUser = await prisma_1.default.user.findUnique({
            where: { email: data.email },
        });
        if (existingUser) {
            throw new Error('USER_ALREADY_EXISTS');
        }
        // Hash password
        const hashedPassword = await (0, password_1.hashPassword)(data.password);
        // Create user
        const user = await prisma_1.default.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                first_name: data.firstName,
                last_name: data.lastName,
                role: data.role,
                company_id: data.companyId,
                branch_id: data.branchId,
            },
            select: {
                id: true,
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                company_id: true,
                branch_id: true,
                created_at: true,
            },
        });
        return user;
    }
    static async login(data) {
        // Find user
        const user = await prisma_1.default.user.findUnique({
            where: { email: data.email },
            include: {
                company: true,
            },
        });
        if (!user) {
            // Log failed login attempt
            await audit_service_1.AuditService.logLogin('unknown', data.email, false, data.ipAddress, data.userAgent);
            throw new Error('INVALID_CREDENTIALS');
        }
        // Check if company is active (for non-super-admins)
        if (user.role !== 'SUPER_ADMIN' && user.company && !user.company.is_active) {
            throw new Error('COMPANY_SUSPENDED');
        }
        // Check if user is active
        if (!user.is_active) {
            throw new Error('USER_INACTIVE');
        }
        // Verify password
        const isValidPassword = await (0, password_1.verifyPassword)(data.password, user.password);
        if (!isValidPassword) {
            // Log failed login attempt
            await audit_service_1.AuditService.logLogin(user.id, data.email, false, data.ipAddress, data.userAgent);
            throw new Error('INVALID_CREDENTIALS');
        }
        // Update last login
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { last_login: new Date() },
        });
        // Log successful login
        await audit_service_1.AuditService.logLogin(user.id, data.email, true, data.ipAddress, data.userAgent);
        // Generate tokens
        const tokenPayload = {
            userId: user.id,
            companyId: user.company_id || undefined,
            role: user.role,
            email: user.email,
        };
        const accessToken = (0, jwt_1.generateAccessToken)(tokenPayload);
        const refreshToken = (0, jwt_1.generateRefreshToken)(tokenPayload);
        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
                companyId: user.company_id,
                branchId: user.branch_id,
            },
            accessToken,
            refreshToken,
        };
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map