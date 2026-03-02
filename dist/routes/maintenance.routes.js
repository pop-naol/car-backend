"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const maintenance_service_1 = require("../services/maintenance.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const createMaintenanceSchema = zod_1.z.object({
    companyId: zod_1.z.string().uuid(),
    vehicleId: zod_1.z.string().uuid(),
    type: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    cost: zod_1.z.number().positive(),
    date: zod_1.z.string().datetime(),
    performedBy: zod_1.z.string().optional(),
    nextMaintenanceDate: zod_1.z.string().datetime().optional(),
    nextMaintenanceOdometer: zod_1.z.number().int().positive().optional(),
});
const updateMaintenanceSchema = zod_1.z.object({
    type: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().min(1).optional(),
    cost: zod_1.z.number().positive().optional(),
    date: zod_1.z.string().datetime().optional(),
    performedBy: zod_1.z.string().optional(),
    nextMaintenanceDate: zod_1.z.string().datetime().optional(),
    nextMaintenanceOdometer: zod_1.z.number().int().positive().optional(),
});
// POST /maintenance - Create maintenance log
router.post('/', (0, rbac_1.requirePermission)('vehicle:update'), async (req, res) => {
    try {
        const data = createMaintenanceSchema.parse(req.body);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== data.companyId) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only create maintenance logs for your own company',
                },
            });
        }
        const maintenanceLog = await maintenance_service_1.MaintenanceService.createMaintenanceLog({
            ...data,
            date: new Date(data.date),
            nextMaintenanceDate: data.nextMaintenanceDate
                ? new Date(data.nextMaintenanceDate)
                : undefined,
        }, req.user.userId);
        res.status(201).json({
            message: 'Maintenance log created successfully',
            maintenanceLog,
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
        console.error('Create maintenance log error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while creating maintenance log',
            },
        });
    }
});
// GET /maintenance - List maintenance logs
router.get('/', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { vehicleId, type, startDate, endDate } = req.query;
        const companyId = req.user.role === 'SUPER_ADMIN' ? undefined : req.user.companyId;
        const maintenanceLogs = await maintenance_service_1.MaintenanceService.getMaintenanceLogs({
            companyId,
            vehicleId: vehicleId,
            type: type,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
        res.json({ maintenanceLogs });
    }
    catch (error) {
        console.error('Get maintenance logs error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching maintenance logs',
            },
        });
    }
});
// GET /maintenance/upcoming - Get upcoming maintenance
router.get('/upcoming', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const upcoming = await maintenance_service_1.MaintenanceService.getUpcomingMaintenance(companyId);
        res.json({ upcoming });
    }
    catch (error) {
        console.error('Get upcoming maintenance error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching upcoming maintenance',
            },
        });
    }
});
// GET /maintenance/vehicle/:vehicleId/history - Get vehicle maintenance history
router.get('/vehicle/:vehicleId/history', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const history = await maintenance_service_1.MaintenanceService.getMaintenanceHistory(vehicleId);
        res.json({ history });
    }
    catch (error) {
        console.error('Get maintenance history error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching maintenance history',
            },
        });
    }
});
// GET /maintenance/cost-by-vehicle - Get maintenance cost by vehicle
router.get('/cost-by-vehicle', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'startDate and endDate parameters are required',
                },
            });
        }
        const companyId = req.user.companyId;
        const report = await maintenance_service_1.MaintenanceService.getMaintenanceCostByVehicle(companyId, new Date(startDate), new Date(endDate));
        res.json({ report });
    }
    catch (error) {
        console.error('Get maintenance cost by vehicle error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching maintenance cost report',
            },
        });
    }
});
// GET /maintenance/:id - Get maintenance log by ID
router.get('/:id', (0, rbac_1.requirePermission)('vehicle:read'), async (req, res) => {
    try {
        const { id } = req.params;
        const maintenanceLog = await maintenance_service_1.MaintenanceService.getMaintenanceLogById(id);
        if (req.user.role !== 'SUPER_ADMIN' && req.user.companyId !== maintenanceLog.company_id) {
            return res.status(403).json({
                error: {
                    code: 'FORBIDDEN',
                    message: 'You can only view maintenance logs from your own company',
                },
            });
        }
        res.json({ maintenanceLog });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'MAINTENANCE_LOG_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'MAINTENANCE_LOG_NOT_FOUND',
                    message: 'Maintenance log not found',
                },
            });
        }
        console.error('Get maintenance log error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching maintenance log',
            },
        });
    }
});
// PATCH /maintenance/:id - Update maintenance log
router.patch('/:id', (0, rbac_1.requirePermission)('vehicle:update'), async (req, res) => {
    try {
        const { id } = req.params;
        const data = updateMaintenanceSchema.parse(req.body);
        const maintenanceLog = await maintenance_service_1.MaintenanceService.updateMaintenanceLog(id, {
            ...data,
            date: data.date ? new Date(data.date) : undefined,
            nextMaintenanceDate: data.nextMaintenanceDate
                ? new Date(data.nextMaintenanceDate)
                : undefined,
        }, req.user.userId, req.user.companyId);
        res.json({
            message: 'Maintenance log updated successfully',
            maintenanceLog,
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
        if (error instanceof Error && error.message === 'MAINTENANCE_LOG_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'MAINTENANCE_LOG_NOT_FOUND',
                    message: 'Maintenance log not found',
                },
            });
        }
        console.error('Update maintenance log error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while updating maintenance log',
            },
        });
    }
});
// DELETE /maintenance/:id - Delete maintenance log
router.delete('/:id', (0, rbac_1.requirePermission)('vehicle:delete'), async (req, res) => {
    try {
        const { id } = req.params;
        const result = await maintenance_service_1.MaintenanceService.deleteMaintenanceLog(id, req.user.userId, req.user.companyId);
        res.json(result);
    }
    catch (error) {
        if (error instanceof Error && error.message === 'MAINTENANCE_LOG_NOT_FOUND') {
            return res.status(404).json({
                error: {
                    code: 'MAINTENANCE_LOG_NOT_FOUND',
                    message: 'Maintenance log not found',
                },
            });
        }
        console.error('Delete maintenance log error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while deleting maintenance log',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=maintenance.routes.js.map