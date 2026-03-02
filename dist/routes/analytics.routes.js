"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analytics_service_1 = require("../services/analytics.service");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
// GET /analytics/dashboard - Get dashboard metrics
router.get('/dashboard', (0, rbac_1.requirePermission)('analytics:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const metrics = await analytics_service_1.AnalyticsService.getDashboardMetrics(companyId);
        res.json({ metrics });
    }
    catch (error) {
        console.error('Get dashboard metrics error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching dashboard metrics',
            },
        });
    }
});
// GET /analytics/dashboard/global - Get global dashboard (Super Admin only)
router.get('/dashboard/global', (0, rbac_1.requirePermission)('analytics:global'), async (req, res) => {
    try {
        const dashboard = await analytics_service_1.AnalyticsService.getGlobalDashboard();
        res.json({ dashboard });
    }
    catch (error) {
        console.error('Get global dashboard error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while fetching global dashboard',
            },
        });
    }
});
// GET /analytics/average-rental-duration - Get average rental duration
router.get('/average-rental-duration', (0, rbac_1.requirePermission)('analytics:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const averageDuration = await analytics_service_1.AnalyticsService.getAverageRentalDuration(companyId);
        res.json({ averageDuration });
    }
    catch (error) {
        console.error('Get average rental duration error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while calculating average rental duration',
            },
        });
    }
});
// GET /analytics/revenue-growth - Get revenue growth rate
router.get('/revenue-growth', (0, rbac_1.requirePermission)('analytics:read'), async (req, res) => {
    try {
        const companyId = req.user.companyId;
        const growthRate = await analytics_service_1.AnalyticsService.getRevenueGrowthRate(companyId);
        res.json({ growthRate });
    }
    catch (error) {
        console.error('Get revenue growth rate error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while calculating revenue growth rate',
            },
        });
    }
});
// GET /analytics/vehicle-roi/:vehicleId - Get vehicle ROI
router.get('/vehicle-roi/:vehicleId', (0, rbac_1.requirePermission)('analytics:read'), async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const roi = await analytics_service_1.AnalyticsService.getVehicleROI(vehicleId);
        if (!roi) {
            return res.status(404).json({
                error: {
                    code: 'VEHICLE_NOT_FOUND',
                    message: 'Vehicle not found or purchase cost not set',
                },
            });
        }
        res.json({ roi });
    }
    catch (error) {
        console.error('Get vehicle ROI error:', error);
        res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An error occurred while calculating vehicle ROI',
            },
        });
    }
});
exports.default = router;
//# sourceMappingURL=analytics.routes.js.map