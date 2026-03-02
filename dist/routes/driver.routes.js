"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const driver_service_1 = require("../services/driver.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createDriverSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    firstName: zod_1.z.string().min(1),
    lastName: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    phone: zod_1.z.string().min(1),
    licenseNumber: zod_1.z.string().min(1),
    licenseExpiry: zod_1.z.string().datetime(),
    dateOfBirth: zod_1.z.string().datetime().optional(),
    address: zod_1.z.string().optional(),
    photoUrl: zod_1.z.string().optional(),
    status: zod_1.z.enum(['ACTIVE', 'ON_TRIP', 'INACTIVE']).optional(),
});
const updateDriverSchema = zod_1.z.object({
    firstName: zod_1.z.string().min(1).optional(),
    lastName: zod_1.z.string().min(1).optional(),
    email: zod_1.z.string().email().optional(),
    password: zod_1.z.string().min(8).optional(),
    phone: zod_1.z.string().min(1).optional(),
    licenseNumber: zod_1.z.string().min(1).optional(),
    licenseExpiry: zod_1.z.string().datetime().optional(),
    dateOfBirth: zod_1.z.string().datetime().optional(),
    address: zod_1.z.string().optional(),
    photoUrl: zod_1.z.string().optional(),
    status: zod_1.z.enum(['ACTIVE', 'ON_TRIP', 'INACTIVE']).optional(),
    isActive: zod_1.z.boolean().optional(),
});
const rateDriverSchema = zod_1.z.object({
    rentalId: zod_1.z.string().uuid(),
    rating: zod_1.z.number().int().min(1).max(5),
    onTime: zod_1.z.boolean(),
});
// POST /drivers - Create driver
router.post('/', (0, rbac_1.requirePermission)('driver:create'), async (req, res) => {
    try {
        const data = createDriverSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create drivers for your own company',
                },
            });
        }
        const driver = await driver_service_1.DriverService.createDriver({
            ...data,
            licenseExpiry: new Date(data.licenseExpiry),
            dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        }, req.user.userId);
        res.status(201).json({
            message: 'Driver created successfully',
            driver,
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
            if (error.message === 'LICENSE_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'LICENSE_ALREADY_EXISTS',
                        message: 'A driver with this license number already exists',
                    },
                });
            }
            if (error.message === 'LICENSE_EXPIRED') {
                return res.status(400).json({
                    error: {
                        code: 'LICENSE_EXPIRED',
                        message: 'License expiry date must be in the future',
                    },
                });
            }
            if (error.message === 'EMAIL_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'EMAIL_ALREADY_EXISTS',
                        message: 'A user with this email already exists',
                    },
                });
            }
        }
        console.error('Create driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating driver',
            },
        });
    }
});
// GET /drivers - List drivers
router.get('/', (0, rbac_1.requirePermission)('driver:read'), async (req, res) => {
    try {
        const { isActive, search } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const drivers = await driver_service_1.DriverService.getDrivers({
            companyId,
            isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
            search: search,
        });
        res.json({ drivers });
    }
    catch (error) {
        console.error('Get drivers error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching drivers',
            },
        });
    }
});
// GET /drivers/:id - Get driver by ID
router.get('/:id', (0, rbac_1.requirePermission)('driver:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const driver = await driver_service_1.DriverService.getDriverById(id);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== driver.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view drivers from your own company',
                },
            });
        }
        res.json({ driver });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DRIVER_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DRIVER_NOT_FOUND',
                    message: 'Driver not found',
                },
            });
        }
        console.error('Get driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching driver',
            },
        });
    }
});
// PATCH /drivers/:id - Update driver
router.patch('/:id', (0, rbac_1.requirePermission)('driver:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateDriverSchema.parse(req.body);
        const driver = await driver_service_1.DriverService.updateDriver(id, {
            ...data,
            licenseExpiry: data.licenseExpiry ? new Date(data.licenseExpiry) : undefined,
        }, req.user.userId, req.user.companyId);
        res.json({
            message: 'Driver updated successfully',
            driver,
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
            if (error.message === 'DRIVER_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'DRIVER_NOT_FOUND',
                        message: 'Driver not found',
                    },
                });
            }
            if (error.message === 'LICENSE_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'LICENSE_ALREADY_EXISTS',
                        message: 'A driver with this license number already exists',
                    },
                });
            }
            if (error.message === 'LICENSE_EXPIRED') {
                return res.status(400).json({
                    error: {
                        code: 'LICENSE_EXPIRED',
                        message: 'License expiry date must be in the future',
                    },
                });
            }
            if (error.message === 'EMAIL_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'EMAIL_ALREADY_EXISTS',
                        message: 'A user with this email already exists',
                    },
                });
            }
        }
        console.error('Update driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating driver',
            },
        });
    }
});
// POST /drivers/:id/rate - Rate driver after trip
router.post('/:id/rate', (0, rbac_1.requirePermission)('driver:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = rateDriverSchema.parse(req.body);
        const driver = await driver_service_1.DriverService.rateDriver(id, data, req.user.userId, req.user.companyId);
        res.json({
            message: 'Driver rated successfully',
            driver,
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
            if (error.message === 'DRIVER_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'DRIVER_NOT_FOUND',
                        message: 'Driver not found',
                    },
                });
            }
            if (error.message === 'RENTAL_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'RENTAL_NOT_FOUND',
                        message: 'Rental not found or does not belong to this driver',
                    },
                });
            }
            if (error.message === 'INVALID_RATING') {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_RATING',
                        message: 'Rating must be between 1 and 5',
                    },
                });
            }
        }
        console.error('Rate driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while rating driver',
            },
        });
    }
});
// POST /drivers/:id/incident - Record incident
router.post('/:id/incident', (0, rbac_1.requirePermission)('driver:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const driver = await driver_service_1.DriverService.recordIncident(id, req.user.userId, req.user.companyId);
        res.json({
            message: 'Incident recorded successfully',
            driver,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DRIVER_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DRIVER_NOT_FOUND',
                    message: 'Driver not found',
                },
            });
        }
        console.error('Record incident error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while recording incident',
            },
        });
    }
});
// GET /drivers/performance/ranking - Get driver performance ranking
router.get('/performance/ranking', (0, rbac_1.requirePermission)('driver:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const ranking = await driver_service_1.DriverService.getDriverPerformanceRanking(companyId);
        res.json({ ranking });
    }
    catch (error) {
        console.error('Get performance ranking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching performance ranking',
            },
        });
    }
});
// GET /drivers/:id/can-drive - Check if driver can drive
router.get('/:id/can-drive', (0, rbac_1.requirePermission)('driver:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await driver_service_1.DriverService.canDrive(id);
        res.json(result);
    }
    catch (error) {
        console.error('Check can drive error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while checking driver eligibility',
            },
        });
    }
});
// DELETE /drivers/:id - Soft delete driver
router.delete('/:id', (0, rbac_1.requirePermission)('driver:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await driver_service_1.DriverService.deleteDriver(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DRIVER_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DRIVER_NOT_FOUND',
                    message: 'Driver not found',
                },
            });
        }
        if (error instanceof Error && error.message === 'DRIVER_ALREADY_DELETED') {
            return res.status(400).json({
                error: {
                    code: 'DRIVER_ALREADY_DELETED',
                    message: 'Driver is already deleted',
                },
            });
        }
        console.error('Delete driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting driver',
            },
        });
    }
});
// POST /drivers/:id/restore - Restore soft-deleted driver
router.post('/:id/restore', (0, rbac_1.requirePermission)('driver:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await driver_service_1.DriverService.restoreDriver(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error && error.message === 'DRIVER_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'DRIVER_NOT_FOUND',
                    message: 'Driver not found',
                },
            });
        }
        if (error instanceof Error && error.message === 'DRIVER_NOT_DELETED') {
            return res.status(400).json({
                error: {
                    code: 'DRIVER_NOT_DELETED',
                    message: 'Driver is not deleted',
                },
            });
        }
        console.error('Restore driver error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while restoring driver',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=driver.routes.js.map