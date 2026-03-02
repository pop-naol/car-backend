"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const vehicle_service_1 = require("../services/vehicle.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
// All vehicle routes require authentication
router.use(auth_1.authenticate);
// Validation schemas
const createVehicleSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    branchId: zod_1.z.string().uuid(),
    vin: zod_1.z.string().min(17).max(17),
    plateNumber: zod_1.z.string().min(1),
    brand: zod_1.z.string().min(1),
    model: zod_1.z.string().min(1),
    year: zod_1.z.number().int().min(1900).max(new Date().getFullYear() + 1),
    fuelType: zod_1.z.string().min(1),
    transmission: zod_1.z.string().min(1),
    dailyRate: zod_1.z.number().positive(),
    weeklyRate: zod_1.z.number().positive(),
    monthlyRate: zod_1.z.number().positive(),
    currentOdometer: zod_1.z.number().nonnegative().optional(),
    currentFuel: zod_1.z.number().min(0).max(100).optional(),
    purchaseCost: zod_1.z.number().positive().optional(),
});
const updateVehicleSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid().optional(),
    plateNumber: zod_1.z.string().min(1).optional(),
    brand: zod_1.z.string().min(1).optional(),
    model: zod_1.z.string().min(1).optional(),
    year: zod_1.z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
    fuelType: zod_1.z.string().min(1).optional(),
    transmission: zod_1.z.string().min(1).optional(),
    dailyRate: zod_1.z.number().positive().optional(),
    weeklyRate: zod_1.z.number().positive().optional(),
    monthlyRate: zod_1.z.number().positive().optional(),
    currentOdometer: zod_1.z.number().nonnegative().optional(),
    currentFuel: zod_1.z.number().min(0).max(100).optional(),
    purchaseCost: zod_1.z.number().positive().optional(),
});
const updateStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE', 'OUT_OF_SERVICE']),
});
const transferVehicleSchema = zod_1.z.object({
    toBranchId: zod_1.z.string().uuid(),
});
// POST /vehicles - Create vehicle
router.post('/', (0, rbac_1.requirePermission)('vehicle:create'), async (req, res) => {
    try {
        const data = createVehicleSchema.parse(req.body);
        // Ensure user can only create vehicles for their company (unless Super Admin)
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create vehicles for your own company',
                },
            });
        }
        const vehicle = await vehicle_service_1.VehicleService.createVehicle(data, req.user.userId);
        res.status(201).json({
            message: 'Vehicle created successfully',
            vehicle,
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
            if (error.message === 'VIN_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'VIN_ALREADY_EXISTS',
                        message: 'A vehicle with this VIN already exists',
                    },
                });
            }
            if (error.message === 'PLATE_NUMBER_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'PLATE_NUMBER_ALREADY_EXISTS',
                        message: 'A vehicle with this plate number already exists in your company',
                    },
                });
            }
        }
        console.error('Create vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating vehicle',
            },
        });
    }
});
// GET /vehicles - List vehicles
router.get('/', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { branchId, status, search } = req.query;
        // Super Admin can see all vehicles, others see only their company's vehicles
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const vehicles = await vehicle_service_1.VehicleService.getVehicles({
            companyId,
            branchId: branchId,
            status: status,
            search: search,
        });
        res.json({ vehicles });
    }
    catch (error) {
        console.error('Get vehicles error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching vehicles',
            },
        });
    }
});
// GET /vehicles/:id - Get vehicle by ID
router.get('/:id', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const vehicle = await vehicle_service_1.VehicleService.getVehicleById(id);
        // Check if user has access to this vehicle
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== vehicle.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view vehicles from your own company',
                },
            });
        }
        res.json({ vehicle });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'VEHICLE_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'VEHICLE_NOT_FOUND',
                    message: 'Vehicle not found',
                },
            });
        }
        console.error('Get vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching vehicle',
            },
        });
    }
});
// PATCH /vehicles/:id - Update vehicle
router.patch('/:id', (0, rbac_1.requirePermission)('vehicle:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateVehicleSchema.parse(req.body);
        const vehicle = await vehicle_service_1.VehicleService.updateVehicle(id, data, req.user.userId, req.user.companyId);
        res.json({
            message: 'Vehicle updated successfully',
            vehicle,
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
            if (error.message === 'VEHICLE_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'VEHICLE_NOT_FOUND',
                        message: 'Vehicle not found',
                    },
                });
            }
            if (error.message === 'PLATE_NUMBER_ALREADY_EXISTS') {
                return res.status(409).json({
                    error: {
                        code: 'PLATE_NUMBER_ALREADY_EXISTS',
                        message: 'A vehicle with this plate number already exists in your company',
                    },
                });
            }
        }
        console.error('Update vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating vehicle',
            },
        });
    }
});
// PATCH /vehicles/:id/status - Update vehicle status
router.patch('/:id/status', (0, rbac_1.requirePermission)('vehicle:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = updateStatusSchema.parse(req.body);
        const vehicle = await vehicle_service_1.VehicleService.updateVehicleStatus(id, status, req.user.userId, req.user.companyId);
        res.json({
            message: 'Vehicle status updated successfully',
            vehicle,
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
        if (error instanceof Error && error.message === 'VEHICLE_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'VEHICLE_NOT_FOUND',
                    message: 'Vehicle not found',
                },
            });
        }
        console.error('Update vehicle status error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating vehicle status',
            },
        });
    }
});
// POST /vehicles/:id/transfer - Transfer vehicle to another branch
router.post('/:id/transfer', (0, rbac_1.requirePermission)('vehicle:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const { toBranchId } = transferVehicleSchema.parse(req.body);
        const vehicle = await vehicle_service_1.VehicleService.transferVehicle(id, toBranchId, req.user.userId, req.user.companyId);
        res.json({
            message: 'Vehicle transferred successfully',
            vehicle,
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
            if (error.message === 'VEHICLE_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'VEHICLE_NOT_FOUND',
                        message: 'Vehicle not found',
                    },
                });
            }
            if (error.message === 'BRANCH_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'BRANCH_NOT_FOUND',
                        message: 'Target branch not found',
                    },
                });
            }
        }
        console.error('Transfer vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while transferring vehicle',
            },
        });
    }
});
// DELETE /vehicles/:id - Delete vehicle (soft delete)
router.delete('/:id', (0, rbac_1.requirePermission)('vehicle:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const vehicle = await vehicle_service_1.VehicleService.deleteVehicle(id, req.user.userId, req.user.companyId);
        res.json({
            message: 'Vehicle deleted successfully',
            vehicle,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message === 'VEHICLE_NOT_FOUND') {
                return res.status(404).json({
                    error: {
                        code: 'VEHICLE_NOT_FOUND',
                        message: 'Vehicle not found',
                    },
                });
            }
            if (error.message === 'VEHICLE_HAS_ACTIVE_BOOKINGS') {
                return res.status(409).json({
                    error: {
                        code: 'VEHICLE_HAS_ACTIVE_BOOKINGS',
                        message: 'Cannot delete vehicle with active bookings',
                    },
                });
            }
        }
        console.error('Delete vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting vehicle',
            },
        });
    }
});
// GET /vehicles/:id/profit - Calculate vehicle profit
router.get('/:id/profit', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'startDate and endDate query parameters are required',
                },
            });
        }
        const profit = await vehicle_service_1.VehicleService.calculateVehicleProfit(id, new Date(startDate), new Date(endDate));
        res.json({ profit });
    }
    catch (error) {
        console.error('Calculate vehicle profit error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while calculating vehicle profit',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=vehicle.routes.js.map