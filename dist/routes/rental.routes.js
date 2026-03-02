"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rental_service_1 = require("../services/rental.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const startRentalSchema = zod_1.z.object({
    bookingId: zod_1.z.string().uuid(),
    startOdometer: zod_1.z.coerce.number().int().nonnegative(),
    startFuel: zod_1.z.coerce.number().min(0).max(100),
    contractUrl: zod_1.z.string().url().optional(),
});
const endRentalSchema = zod_1.z.object({
    endOdometer: zod_1.z.number().int().nonnegative(),
    endFuel: zod_1.z.number().min(0).max(100),
    damageNotes: zod_1.z.string().optional(),
    damageCost: zod_1.z.number().nonnegative().optional(),
});
// POST /rentals/start - Start rental from confirmed booking
router.post('/start', (0, rbac_1.requirePermission)('rental:create'), async (req, res) => {
    try {
        const data = startRentalSchema.parse(req.body);
        const rental = await rental_service_1.RentalService.startRental(data, req.user.userId, req.user.companyId);
        res.status(201).json({
            message: 'Rental started successfully',
            rental,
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
            if (error.message === 'BOOKING_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'BOOKING_NOT_FOUND',
                        message: 'Booking not found',
                    },
                });
            }
            if (error.message === 'BOOKING_NOT_CONFIRMED') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_NOT_CONFIRMED',
                        message: 'Only confirmed bookings can be started',
                    },
                });
            }
            if (error.message === 'INVALID_ODOMETER') {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_ODOMETER',
                        message: 'Start odometer cannot be less than current vehicle odometer',
                    },
                });
            }
        }
        console.error('Start rental error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while starting rental',
            },
        });
    }
});
// POST /rentals/:id/end - End rental
router.post('/:id/end', (0, rbac_1.requirePermission)('rental:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = endRentalSchema.parse(req.body);
        const rental = await rental_service_1.RentalService.endRental(id, data, req.user.userId, req.user.companyId);
        res.json({
            message: 'Rental ended successfully',
            rental,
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
            if (error.message === 'RENTAL_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'RENTAL_NOT_FOUND',
                        message: 'Rental not found',
                    },
                });
            }
            if (error.message === 'RENTAL_NOT_ACTIVE') {
                return res.status(400).json({
                    error: {
                        code: 'RENTAL_NOT_ACTIVE',
                        message: 'Only active rentals can be ended',
                    },
                });
            }
            if (error.message === 'INVALID_ODOMETER') {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_ODOMETER',
                        message: 'End odometer cannot be less than start odometer',
                    },
                });
            }
        }
        console.error('End rental error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while ending rental',
            },
        });
    }
});
// GET /rentals - List rentals
router.get('/', (0, rbac_1.requirePermission)('rental:read'), async (req, res) => {
    try {
        const { customerId, vehicleId, status } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const isDriver = req.user.role === 'DRIVER';
        const rentals = await rental_service_1.RentalService.getRentals({
            companyId,
            customerId: customerId,
            vehicleId: vehicleId,
            status: status,
            driverId: isDriver ? req.user.userId : undefined,
        });
        res.json({ rentals });
    }
    catch (error) {
        console.error('Get rentals error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching rentals',
            },
        });
    }
});
// GET /rentals/active - Get active rentals
router.get('/active', (0, rbac_1.requirePermission)('rental:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const rentals = await rental_service_1.RentalService.getActiveRentals(companyId);
        res.json({ rentals });
    }
    catch (error) {
        console.error('Get active rentals error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching active rentals',
            },
        });
    }
});
// GET /rentals/overdue - Get overdue rentals
router.get('/overdue', (0, rbac_1.requirePermission)('rental:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const rentals = await rental_service_1.RentalService.getOverdueRentals(companyId);
        res.json({ rentals });
    }
    catch (error) {
        console.error('Get overdue rentals error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching overdue rentals',
            },
        });
    }
});
// GET /rentals/:id - Get rental by ID
router.get('/:id', (0, rbac_1.requirePermission)('rental:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const rental = await rental_service_1.RentalService.getRentalById(id);
        if (req.user.role === 'DRIVER' && rental.driver_id !== req.user.userId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view rentals assigned to you',
                },
            });
        }
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== rental.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view rentals from your own company',
                },
            });
        }
        res.json({ rental });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'RENTAL_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'RENTAL_NOT_FOUND',
                    message: 'Rental not found',
                },
            });
        }
        console.error('Get rental error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching rental',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=rental.routes.js.map