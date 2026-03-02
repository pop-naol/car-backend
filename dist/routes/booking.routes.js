"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const booking_service_1 = require("../services/booking.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createBookingSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    customerId: zod_1.z.string().uuid(),
    vehicleId: zod_1.z.string().uuid(),
    branchId: zod_1.z.string().uuid(),
    startDate: zod_1.z.string().datetime(),
    endDate: zod_1.z.string().datetime(),
    driverId: zod_1.z.string().uuid().optional(),
    estimatedCost: zod_1.z.number().positive(),
    discountCode: zod_1.z.string().optional(),
    discountAmount: zod_1.z.number().nonnegative().optional(),
    notes: zod_1.z.string().optional(),
    pickupLocationType: zod_1.z.enum(['OFFICE', 'BRANCH_A', 'CUSTOM']).optional(),
    pickupLocationLabel: zod_1.z.string().optional(),
    dropoffLocation: zod_1.z.string().optional(),
});
const updateBookingSchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    driverId: zod_1.z.string().uuid().optional(),
    estimatedCost: zod_1.z.number().positive().optional(),
    discountCode: zod_1.z.string().optional(),
    discountAmount: zod_1.z.number().nonnegative().optional(),
    notes: zod_1.z.string().optional(),
    pickupLocationType: zod_1.z.enum(['OFFICE', 'BRANCH_A', 'CUSTOM']).optional(),
    pickupLocationLabel: zod_1.z.string().optional(),
    dropoffLocation: zod_1.z.string().optional(),
});
const addServiceSchema = zod_1.z.object({
    serviceType: zod_1.z.string().min(1),
    serviceName: zod_1.z.string().min(1),
    price: zod_1.z.number().positive(),
});
const checkAvailabilitySchema = zod_1.z.object({
    vehicleId: zod_1.z.string().uuid(),
    startDate: zod_1.z.string().datetime(),
    endDate: zod_1.z.string().datetime(),
});
// POST /bookings/check-availability - Check vehicle availability
router.post('/check-availability', (0, rbac_1.requirePermission)('booking:read'), async (req, res) => {
    try {
        const data = checkAvailabilitySchema.parse(req.body);
        const result = await booking_service_1.BookingService.checkAvailability(data.vehicleId, new Date(data.startDate), new Date(data.endDate));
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
        console.error('Check availability error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while checking availability',
            },
        });
    }
});
// POST /bookings - Create booking
router.post('/', (0, rbac_1.requirePermission)('booking:create'), async (req, res) => {
    try {
        const data = createBookingSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create bookings for your own company',
                },
            });
        }
        const booking = await booking_service_1.BookingService.createBooking({
            ...data,
            startDate: new Date(data.startDate),
            endDate: new Date(data.endDate),
        }, req.user.userId);
        res.status(201).json({
            message: 'Booking created successfully',
            booking,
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
            if (error.message === 'CUSTOMER_BLACKLISTED') {
                return res.status(403).json({
                    error: {
                        code: 'CUSTOMER_BLACKLISTED',
                        message: 'Customer is blacklisted and cannot rent',
                    },
                });
            }
            if (error.message === 'LICENSE_EXPIRED') {
                return res.status(400).json({
                    error: {
                        code: 'LICENSE_EXPIRED',
                        message: 'Customer license has expired',
                    },
                });
            }
            if (error.message === 'INVALID_DATE_RANGE') {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_DATE_RANGE',
                        message: 'End date must be after start date',
                    },
                });
            }
            if (error.message === 'START_DATE_IN_PAST') {
                return res.status(400).json({
                    error: {
                        code: 'START_DATE_IN_PAST',
                        message: 'Start date cannot be in the past',
                    },
                });
            }
            if (error.message === 'VEHICLE_NOT_AVAILABLE') {
                return res.status(409).json({
                    error: {
                        code: 'VEHICLE_NOT_AVAILABLE',
                        message: 'Vehicle is not available for the selected dates',
                    },
                });
            }
            if (error.message === 'VEHICLE_NOT_FOUND_OR_UNAVAILABLE') {
                return res.status(404).json({
                    error: {
                        code: 'VEHICLE_NOT_FOUND_OR_UNAVAILABLE',
                        message: 'Vehicle not found or not available for booking',
                    },
                });
            }
        }
        console.error('Create booking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating booking',
            },
        });
    }
});
// GET /bookings - List bookings
router.get('/', (0, rbac_1.requirePermission)('booking:read'), async (req, res) => {
    try {
        const { branchId, customerId, vehicleId, status, startDate, endDate } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const isDriver = req.user.role === 'DRIVER';
        const bookings = await booking_service_1.BookingService.getBookings({
            companyId,
            branchId: branchId,
            customerId: customerId,
            vehicleId: vehicleId,
            driverId: isDriver ? req.user.userId : undefined,
            status: status,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.json({ bookings });
    }
    catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching bookings',
            },
        });
    }
});
// GET /bookings/overdue - Get overdue bookings
router.get('/overdue', (0, rbac_1.requirePermission)('booking:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const bookings = await booking_service_1.BookingService.getOverdueBookings(companyId);
        res.json({ bookings });
    }
    catch (error) {
        console.error('Get overdue bookings error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching overdue bookings',
            },
        });
    }
});
// GET /bookings/:id - Get booking by ID
router.get('/:id', (0, rbac_1.requirePermission)('booking:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await booking_service_1.BookingService.getBookingById(id);
        if (req.user.role === 'DRIVER' && booking.driver_id !== req.user.userId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view bookings assigned to you',
                },
            });
        }
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== booking.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view bookings from your own company',
                },
            });
        }
        res.json({ booking });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'BOOKING_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'BOOKING_NOT_FOUND',
                    message: 'Booking not found',
                },
            });
        }
        console.error('Get booking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching booking',
            },
        });
    }
});
// PATCH /bookings/:id - Update booking
router.patch('/:id', (0, rbac_1.requirePermission)('booking:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateBookingSchema.parse(req.body);
        const booking = await booking_service_1.BookingService.updateBooking(id, {
            ...data,
            startDate: data.startDate ? new Date(data.startDate) : undefined,
            endDate: data.endDate ? new Date(data.endDate) : undefined,
        }, req.user.userId, req.user.companyId);
        res.json({
            message: 'Booking updated successfully',
            booking,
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
            if (error.message === 'BOOKING_CANNOT_BE_MODIFIED') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_CANNOT_BE_MODIFIED',
                        message: 'Only pending or confirmed bookings can be modified',
                    },
                });
            }
            if (error.message === 'INVALID_DATE_RANGE') {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_DATE_RANGE',
                        message: 'End date must be after start date',
                    },
                });
            }
            if (error.message === 'VEHICLE_NOT_AVAILABLE') {
                return res.status(409).json({
                    error: {
                        code: 'VEHICLE_NOT_AVAILABLE',
                        message: 'Vehicle is not available for the selected dates',
                    },
                });
            }
        }
        console.error('Update booking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating booking',
            },
        });
    }
});
// PATCH /bookings/:id/confirm - Confirm booking
router.patch('/:id/confirm', (0, rbac_1.requirePermission)('booking:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await booking_service_1.BookingService.confirmBooking(id, req.user.userId, req.user.companyId);
        res.json({
            message: 'Booking confirmed successfully',
            booking,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'BOOKING_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'BOOKING_NOT_FOUND',
                        message: 'Booking not found',
                    },
                });
            }
            if (error.message === 'BOOKING_NOT_PENDING') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_NOT_PENDING',
                        message: 'Only pending bookings can be confirmed',
                    },
                });
            }
            if (error.message === 'VEHICLE_NOT_AVAILABLE') {
                return res.status(409).json({
                    error: {
                        code: 'VEHICLE_NOT_AVAILABLE',
                        message: 'Vehicle is no longer available',
                    },
                });
            }
        }
        console.error('Confirm booking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while confirming booking',
            },
        });
    }
});
// PATCH /bookings/:id/cancel - Cancel booking
router.patch('/:id/cancel', (0, rbac_1.requirePermission)('booking:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await booking_service_1.BookingService.cancelBooking(id, req.user.userId, req.user.companyId);
        res.json({
            message: 'Booking cancelled successfully',
            booking,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'BOOKING_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'BOOKING_NOT_FOUND',
                        message: 'Booking not found',
                    },
                });
            }
            if (error.message === 'BOOKING_CANNOT_BE_CANCELLED') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_CANNOT_BE_CANCELLED',
                        message: 'Only pending or confirmed bookings can be cancelled',
                    },
                });
            }
        }
        console.error('Cancel booking error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while cancelling booking',
            },
        });
    }
});
// POST /bookings/:id/services - Add service to booking
router.post('/:id/services', (0, rbac_1.requirePermission)('booking:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = addServiceSchema.parse(req.body);
        const service = await booking_service_1.BookingService.addService(id, data, req.user.userId, req.user.companyId);
        res.status(201).json({
            message: 'Service added successfully',
            service,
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
            if (error.message === 'BOOKING_CANNOT_BE_MODIFIED') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_CANNOT_BE_MODIFIED',
                        message: 'Only pending or confirmed bookings can be modified',
                    },
                });
            }
        }
        console.error('Add service error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while adding service',
            },
        });
    }
});
// DELETE /bookings/services/:serviceId - Remove service from booking
router.delete('/services/:serviceId', (0, rbac_1.requirePermission)('booking:update'), async (req, res) => {
    try {
        const { serviceId } = req.params;
        const result = await booking_service_1.BookingService.removeService(serviceId, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'SERVICE_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'SERVICE_NOT_FOUND',
                        message: 'Service not found',
                    },
                });
            }
            if (error.message === 'BOOKING_CANNOT_BE_MODIFIED') {
                return res.status(400).json({
                    error: {
                        code: 'BOOKING_CANNOT_BE_MODIFIED',
                        message: 'Only pending or confirmed bookings can be modified',
                    },
                });
            }
        }
        console.error('Remove service error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while removing service',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=booking.routes.js.map