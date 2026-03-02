"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
const jwt_1 = require("../utils/jwt");
const prisma_1 = require("../lib/prisma");
function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Missing or invalid authorization header',
                },
            });
        }
        const token = authHeader.substring(7);
        const payload = (0, jwt_1.verifyToken)(token);
        req.user = payload;
        // Set tenant context for Prisma middleware
        prisma_1.tenantContext.run({
            companyId: payload.companyId,
            userId: payload.userId,
            role: payload.role,
        }, () => {
            next();
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'TOKEN_EXPIRED') {
                return res.status(401).json({
                    error: {
                        code: 'TOKEN_EXPIRED',
                        message: 'Access token has expired',
                    },
                });
            }
        }
        return res.status(401).json({
            error: {
                code: 'INVALID_TOKEN',
                message: 'Invalid access token',
            },
        });
    }
}
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
    }
    try {
        const token = authHeader.substring(7);
        const payload = (0, jwt_1.verifyToken)(token);
        req.user = payload;
        prisma_1.tenantContext.run({
            companyId: payload.companyId,
            userId: payload.userId,
            role: payload.role,
        }, () => {
            next();
        });
    }
    catch {
        // Invalid token, but continue without auth
        next();
    }
}
//# sourceMappingURL=auth.js.map