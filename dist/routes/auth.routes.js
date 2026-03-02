"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = require("../services/auth.service");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
// Validation schemas
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    firstName: zod_1.z.string().min(1),
    lastName: zod_1.z.string().min(1),
    role: zod_1.z.enum(['SUPER_ADMIN', 'COMPANY_MANAGER', 'EMPLOYEE', 'DRIVER', 'CUSTOMER']),
    companyId: zod_1.z.string().uuid().optional(),
    branchId: zod_1.z.string().uuid().optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
// POST /auth/register
router.post('/register', async (req, res) => {
    try {
        const data = registerSchema.parse(req.body);
        const user = await auth_service_1.AuthService.register(data);
        res.status(201).json({
            message: 'User registered successfully',
            user,
        });
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        if (error instanceof Error) {
            if (error.message === 'USER_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'USER_ALREADY_EXISTS',
                        message: 'A user with this email already exists',
                    },
                });
            }
        }
        console.error('Registration error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred during registration',
            },
        });
    }
});
// POST /auth/login
router.post('/login', async (req, res) => {
    try {
        const data = loginSchema.parse(req.body);
        const ipAddress = req.headers['x-forwarded-for']?.split(',')[0] ||
            req.socket.remoteAddress ||
            'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';
        const result = await auth_service_1.AuthService.login({
            ...data,
            ipAddress,
            userAgent,
        });
        res.json(result);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: error.errors,
                },
            });
        }
        if (error instanceof Error) {
            if (error.message === 'INVALID_CREDENTIALS') {
                return res.status(401).json({
                    error: {
                        code: 'INVALID_CREDENTIALS',
                        message: 'Invalid email or password',
                    },
                });
            }
            if (error.message === 'COMPANY_SUSPENDED') {
                return res.status(403).json({
                    error: {
                        code: 'COMPANY_SUSPENDED',
                        message: 'Your company account has been suspended',
                    },
                });
            }
            if (error.message === 'USER_INACTIVE') {
                return res.status(403).json({
                    error: {
                        code: 'USER_INACTIVE',
                        message: 'Your account has been deactivated',
                    },
                });
            }
        }
        console.error('Login error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred during login',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map