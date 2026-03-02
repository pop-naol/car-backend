"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehicleService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
class VehicleService {
    static async createVehicle(data, userId) {
        // Check VIN uniqueness
        const existingVin = await prisma_1.default.vehicle.findUnique({
            where: { vin: data.vin },
        });
        if (existingVin) {
            throw new Error('VIN_ALREADY_EXISTS');
        }
        // Check plate number uniqueness within company
        const existingPlate = await prisma_1.default.vehicle.findFirst({
            where: {
                company_id: data.companyId,
                plate_number: data.plateNumber,
                deleted_at: null,
            },
        });
        if (existingPlate) {
            throw new Error('PLATE_NUMBER_ALREADY_EXISTS');
        }
        const vehicle = await prisma_1.default.vehicle.create({
            data: {
                company_id: data.companyId,
                branch_id: data.branchId,
                vin: data.vin,
                plate_number: data.plateNumber,
                brand: data.brand,
                model: data.model,
                year: data.year,
                fuel_type: data.fuelType,
                transmission: data.transmission,
                daily_rate: data.dailyRate,
                weekly_rate: data.weeklyRate,
                monthly_rate: data.monthlyRate,
                current_odometer: data.currentOdometer || 0,
                current_fuel: data.currentFuel || 100,
                purchase_cost: data.purchaseCost,
                status: 'AVAILABLE',
            },
            include: {
                branch: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Vehicle',
            entityId: vehicle.id,
            newValues: vehicle,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return vehicle;
    }
    static async getVehicles(filters) {
        const where = {
            deleted_at: null,
        };
        if (filters?.companyId) {
            where.company_id = filters.companyId;
        }
        if (filters?.branchId) {
            where.branch_id = filters.branchId;
        }
        if (filters?.status) {
            where.status = filters.status;
        }
        if (filters?.search) {
            where.OR = [
                { vin: { contains: filters.search } },
                { plate_number: { contains: filters.search } },
                { brand: { contains: filters.search } },
                { model: { contains: filters.search } },
            ];
        }
        return prisma_1.default.vehicle.findMany({
            where,
            include: {
                branch: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        bookings: true,
                        rentals: true,
                        maintenance_logs: true,
                    },
                },
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    static async getVehicleById(id) {
        const vehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id,
                deleted_at: null,
            },
            include: {
                branch: true,
                company: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                maintenance_logs: {
                    orderBy: {
                        date: 'desc',
                    },
                    take: 10,
                },
                _count: {
                    select: {
                        bookings: true,
                        rentals: true,
                    },
                },
            },
        });
        if (!vehicle) {
            throw new Error('VEHICLE_NOT_FOUND');
        }
        return vehicle;
    }
    static async updateVehicle(id, data, userId, companyId) {
        const oldVehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id,
                deleted_at: null,
            },
        });
        if (!oldVehicle) {
            throw new Error('VEHICLE_NOT_FOUND');
        }
        // Check plate number uniqueness if being updated
        if (data.plateNumber && data.plateNumber !== oldVehicle.plate_number) {
            const existingPlate = await prisma_1.default.vehicle.findFirst({
                where: {
                    company_id: companyId,
                    plate_number: data.plateNumber,
                    id: { not: id },
                    deleted_at: null,
                },
            });
            if (existingPlate) {
                throw new Error('PLATE_NUMBER_ALREADY_EXISTS');
            }
        }
        const vehicle = await prisma_1.default.vehicle.update({
            where: { id },
            data: {
                branch_id: data.branchId,
                plate_number: data.plateNumber,
                brand: data.brand,
                model: data.model,
                year: data.year,
                fuel_type: data.fuelType,
                transmission: data.transmission,
                daily_rate: data.dailyRate,
                weekly_rate: data.weeklyRate,
                monthly_rate: data.monthlyRate,
                current_odometer: data.currentOdometer,
                current_fuel: data.currentFuel,
                purchase_cost: data.purchaseCost,
            },
            include: {
                branch: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'UPDATE',
            entityType: 'Vehicle',
            entityId: vehicle.id,
            oldValues: oldVehicle,
            newValues: vehicle,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return vehicle;
    }
    static async updateVehicleStatus(id, status, userId, companyId) {
        const oldVehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id,
                deleted_at: null,
            },
        });
        if (!oldVehicle) {
            throw new Error('VEHICLE_NOT_FOUND');
        }
        const vehicle = await prisma_1.default.vehicle.update({
            where: { id },
            data: { status },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'UPDATE_STATUS',
            entityType: 'Vehicle',
            entityId: vehicle.id,
            oldValues: { status: oldVehicle.status },
            newValues: { status },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return vehicle;
    }
    static async transferVehicle(id, toBranchId, userId, companyId) {
        const vehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id,
                deleted_at: null,
            },
        });
        if (!vehicle) {
            throw new Error('VEHICLE_NOT_FOUND');
        }
        // Verify target branch belongs to same company
        const targetBranch = await prisma_1.default.branch.findFirst({
            where: {
                id: toBranchId,
                company_id: companyId,
            },
        });
        if (!targetBranch) {
            throw new Error('BRANCH_NOT_FOUND');
        }
        const oldBranchId = vehicle.branch_id;
        const updatedVehicle = await prisma_1.default.vehicle.update({
            where: { id },
            data: { branch_id: toBranchId },
            include: {
                branch: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'TRANSFER',
            entityType: 'Vehicle',
            entityId: vehicle.id,
            oldValues: { branch_id: oldBranchId },
            newValues: { branch_id: toBranchId },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return updatedVehicle;
    }
    static async deleteVehicle(id, userId, companyId) {
        const vehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id,
                deleted_at: null,
            },
        });
        if (!vehicle) {
            throw new Error('VEHICLE_NOT_FOUND');
        }
        // Check for active bookings or rentals
        const activeBookings = await prisma_1.default.booking.count({
            where: {
                vehicle_id: id,
                status: { in: ['CONFIRMED', 'ACTIVE'] },
            },
        });
        if (activeBookings > 0) {
            throw new Error('VEHICLE_HAS_ACTIVE_BOOKINGS');
        }
        // Soft delete
        const deletedVehicle = await prisma_1.default.vehicle.update({
            where: { id },
            data: {
                deleted_at: new Date(),
                status: 'OUT_OF_SERVICE',
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'DELETE',
            entityType: 'Vehicle',
            entityId: vehicle.id,
            oldValues: vehicle,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return deletedVehicle;
    }
    static async calculateVehicleProfit(vehicleId, startDate, endDate) {
        // Get all revenue for this vehicle
        const revenue = await prisma_1.default.revenue.aggregate({
            where: {
                rental_id: {
                    in: (await prisma_1.default.rental.findMany({
                        where: {
                            vehicle_id: vehicleId,
                            created_at: {
                                gte: startDate,
                                lte: endDate,
                            },
                        },
                        select: { id: true },
                    })).map(r => r.id),
                },
            },
            _sum: {
                amount: true,
            },
        });
        // Get all expenses for this vehicle
        const expenses = await prisma_1.default.expense.aggregate({
            where: {
                vehicle_id: vehicleId,
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
            _sum: {
                amount: true,
            },
        });
        const totalRevenue = revenue._sum.amount || 0;
        const totalExpenses = expenses._sum.amount || 0;
        const profit = Number(totalRevenue) - Number(totalExpenses);
        return {
            vehicleId,
            startDate,
            endDate,
            totalRevenue,
            totalExpenses,
            profit,
        };
    }
}
exports.VehicleService = VehicleService;
//# sourceMappingURL=vehicle.service.js.map