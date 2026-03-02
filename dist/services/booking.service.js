"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const audit_service_1 = require("./audit.service");
const customer_service_1 = require("./customer.service");
const notification_service_1 = require("./notification.service");
class BookingService {
    static parseNotesPayload(notes) {
        if (!notes)
            return {};
        try {
            const parsed = JSON.parse(notes);
            if (parsed && typeof parsed === 'object') {
                return {
                    plainNotes: parsed.plainNotes,
                    assignment: parsed.assignment,
                };
            }
            return { plainNotes: notes };
        }
        catch {
            return { plainNotes: notes };
        }
    }
    static buildNotesPayload(notes, assignment) {
        const payload = {};
        if (notes)
            payload.plainNotes = notes;
        if (assignment)
            payload.assignment = assignment;
        if (!payload.plainNotes && !payload.assignment)
            return null;
        return JSON.stringify(payload);
    }
    static enrichBooking(booking) {
        const payload = this.parseNotesPayload(booking.notes);
        return {
            ...booking,
            notes: payload.plainNotes || null,
            pickup_location_type: payload.assignment?.pickupLocationType || null,
            pickup_location_label: payload.assignment?.pickupLocationLabel || null,
            dropoff_location: payload.assignment?.dropoffLocation || null,
        };
    }
    static buildDriverTaskMessage(booking) {
        const customerName = `${booking.customer.first_name} ${booking.customer.last_name}`;
        const customerPhone = booking.customer.phone || 'N/A';
        const vehicleName = `${booking.vehicle.brand} ${booking.vehicle.model} (${booking.vehicle.plate_number})`;
        const pickup = booking.pickup_location_label || booking.pickup_location_type || 'Not specified';
        const dropoff = booking.dropoff_location || 'Not specified';
        const additionalNotes = booking.notes || 'None';
        return `Client: ${customerName} (${customerPhone}) | Car: ${vehicleName} | Pickup: ${pickup} | Drop-off: ${dropoff} | Date: ${new Date(booking.start_date).toLocaleString()} | Notes: ${additionalNotes}`;
    }
    static async notifyDriverIfAssigned(previousDriverId, booking, companyId) {
        if (!booking.driver_id)
            return;
        const enrichedBooking = this.enrichBooking(booking);
        const message = this.buildDriverTaskMessage(enrichedBooking);
        if (!previousDriverId || previousDriverId !== booking.driver_id) {
            await notification_service_1.NotificationService.notifyDriverTaskAssigned({
                companyId,
                driverId: booking.driver_id,
                taskId: booking.id,
                title: 'New Task Assigned',
                message,
            });
            return;
        }
        await notification_service_1.NotificationService.notifyDriverTaskUpdated({
            companyId,
            driverId: booking.driver_id,
            taskId: booking.id,
            title: 'Task Details Updated',
            message,
        });
    }
    static async attachCreatedByToBookings(bookings) {
        if (bookings.length === 0)
            return [];
        const createLogs = await prisma_1.default.auditLog.findMany({
            where: {
                entity_type: 'Booking',
                action: 'CREATE',
                entity_id: {
                    in: bookings.map((item) => item.id),
                },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        role: true,
                    },
                },
            },
            orderBy: {
                created_at: 'asc',
            },
        });
        const creatorByBookingId = new Map();
        for (const log of createLogs) {
            if (!creatorByBookingId.has(log.entity_id)) {
                creatorByBookingId.set(log.entity_id, log.user);
            }
        }
        return bookings.map((booking) => ({
            ...booking,
            created_by: creatorByBookingId.get(booking.id) || null,
        }));
    }
    static async checkAvailability(vehicleId, startDate, endDate, excludeBookingId) {
        const conflictingBookings = await prisma_1.default.booking.findMany({
            where: {
                vehicle_id: vehicleId,
                id: excludeBookingId ? { not: excludeBookingId } : undefined,
                status: { in: ['CONFIRMED', 'ACTIVE'] },
                OR: [
                    { AND: [{ start_date: { lte: startDate } }, { end_date: { gte: startDate } }] },
                    { AND: [{ start_date: { lte: endDate } }, { end_date: { gte: endDate } }] },
                    { AND: [{ start_date: { gte: startDate } }, { end_date: { lte: endDate } }] },
                ],
            },
            include: {
                customer: {
                    select: {
                        first_name: true,
                        last_name: true,
                    },
                },
            },
        });
        if (conflictingBookings.length > 0) {
            return { available: false, conflictingBookings };
        }
        return { available: true };
    }
    static async createBooking(data, userId) {
        const customerCheck = await customer_service_1.CustomerService.canRent(data.customerId);
        if (!customerCheck.canRent) {
            throw new Error(customerCheck.reason || 'CUSTOMER_CANNOT_RENT');
        }
        if (data.startDate >= data.endDate) {
            throw new Error('INVALID_DATE_RANGE');
        }
        if (data.startDate < new Date()) {
            throw new Error('START_DATE_IN_PAST');
        }
        const availability = await this.checkAvailability(data.vehicleId, data.startDate, data.endDate);
        if (!availability.available) {
            throw new Error('VEHICLE_NOT_AVAILABLE');
        }
        const vehicle = await prisma_1.default.vehicle.findFirst({
            where: {
                id: data.vehicleId,
                status: { in: ['AVAILABLE', 'RESERVED'] },
                deleted_at: null,
            },
        });
        if (!vehicle) {
            throw new Error('VEHICLE_NOT_FOUND_OR_UNAVAILABLE');
        }
        const booking = await prisma_1.default.booking.create({
            data: {
                company_id: data.companyId,
                customer_id: data.customerId,
                vehicle_id: data.vehicleId,
                driver_id: data.driverId,
                start_date: data.startDate,
                end_date: data.endDate,
                estimated_cost: data.estimatedCost,
                discount_code: data.discountCode,
                discount_amount: data.discountAmount || 0,
                status: 'PENDING',
                notes: this.buildNotesPayload(data.notes, {
                    pickupLocationType: data.pickupLocationType || 'OFFICE',
                    pickupLocationLabel: data.pickupLocationLabel,
                    dropoffLocation: data.dropoffLocation,
                }),
            },
            include: {
                customer: true,
                vehicle: true,
                driver: true,
                services: true,
            },
        });
        await prisma_1.default.vehicle.update({
            where: { id: data.vehicleId },
            data: { status: 'RESERVED' },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId: data.companyId,
            action: 'CREATE',
            entityType: 'Booking',
            entityId: booking.id,
            newValues: booking,
            ipAddress: 'system',
            userAgent: 'system',
        });
        await this.notifyDriverIfAssigned(null, booking, data.companyId);
        return this.enrichBooking(booking);
    }
    static async getBookings(filters) {
        const where = {};
        if (filters?.companyId)
            where.company_id = filters.companyId;
        if (filters?.customerId)
            where.customer_id = filters.customerId;
        if (filters?.vehicleId)
            where.vehicle_id = filters.vehicleId;
        if (filters?.status)
            where.status = filters.status;
        if (filters?.driverId)
            where.driver_id = filters.driverId;
        if (filters?.branchId)
            where.vehicle = { branch_id: filters.branchId };
        if (filters?.startDate || filters?.endDate) {
            where.AND = [];
            if (filters.startDate)
                where.AND.push({ start_date: { gte: filters.startDate } });
            if (filters.endDate)
                where.AND.push({ end_date: { lte: filters.endDate } });
        }
        const bookings = await prisma_1.default.booking.findMany({
            where,
            include: {
                customer: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                    },
                },
                vehicle: {
                    select: {
                        id: true,
                        brand: true,
                        model: true,
                        plate_number: true,
                        year: true,
                        branch_id: true,
                    },
                },
                driver: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        phone: true,
                    },
                },
                services: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
        const withCreator = await this.attachCreatedByToBookings(bookings);
        return withCreator.map((booking) => this.enrichBooking(booking));
    }
    static async getBookingById(id) {
        const booking = await prisma_1.default.booking.findUnique({
            where: { id },
            include: {
                customer: true,
                vehicle: true,
                driver: true,
                services: true,
            },
        });
        if (!booking) {
            throw new Error('BOOKING_NOT_FOUND');
        }
        const withCreator = await this.attachCreatedByToBookings([booking]);
        return this.enrichBooking(withCreator[0]);
    }
    static async updateBooking(id, data, userId, companyId) {
        const oldBooking = await prisma_1.default.booking.findUnique({ where: { id } });
        if (!oldBooking)
            throw new Error('BOOKING_NOT_FOUND');
        if (!['PENDING', 'CONFIRMED'].includes(oldBooking.status)) {
            throw new Error('BOOKING_CANNOT_BE_MODIFIED');
        }
        if (data.startDate || data.endDate) {
            const startDate = data.startDate || oldBooking.start_date;
            const endDate = data.endDate || oldBooking.end_date;
            if (startDate >= endDate)
                throw new Error('INVALID_DATE_RANGE');
            const availability = await this.checkAvailability(oldBooking.vehicle_id, startDate, endDate, id);
            if (!availability.available)
                throw new Error('VEHICLE_NOT_AVAILABLE');
        }
        const booking = await prisma_1.default.booking.update({
            where: { id },
            data: {
                start_date: data.startDate,
                end_date: data.endDate,
                driver_id: data.driverId,
                estimated_cost: data.estimatedCost,
                discount_code: data.discountCode,
                discount_amount: data.discountAmount,
                notes: this.buildNotesPayload(data.notes !== undefined ? data.notes : this.parseNotesPayload(oldBooking.notes).plainNotes, {
                    pickupLocationType: data.pickupLocationType ||
                        this.parseNotesPayload(oldBooking.notes).assignment?.pickupLocationType ||
                        'OFFICE',
                    pickupLocationLabel: data.pickupLocationLabel !== undefined
                        ? data.pickupLocationLabel
                        : this.parseNotesPayload(oldBooking.notes).assignment?.pickupLocationLabel,
                    dropoffLocation: data.dropoffLocation !== undefined
                        ? data.dropoffLocation
                        : this.parseNotesPayload(oldBooking.notes).assignment?.dropoffLocation,
                }),
            },
            include: {
                customer: true,
                vehicle: true,
                driver: true,
                services: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'UPDATE',
            entityType: 'Booking',
            entityId: booking.id,
            oldValues: oldBooking,
            newValues: booking,
            ipAddress: 'system',
            userAgent: 'system',
        });
        await this.notifyDriverIfAssigned(oldBooking.driver_id, booking, companyId);
        return this.enrichBooking(booking);
    }
    static async confirmBooking(id, userId, companyId) {
        const booking = await prisma_1.default.booking.findUnique({ where: { id } });
        if (!booking)
            throw new Error('BOOKING_NOT_FOUND');
        if (booking.status !== 'PENDING')
            throw new Error('BOOKING_NOT_PENDING');
        const availability = await this.checkAvailability(booking.vehicle_id, booking.start_date, booking.end_date, id);
        if (!availability.available)
            throw new Error('VEHICLE_NOT_AVAILABLE');
        const updatedBooking = await prisma_1.default.booking.update({
            where: { id },
            data: { status: 'CONFIRMED' },
            include: {
                customer: true,
                vehicle: true,
                driver: true,
                services: true,
            },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'CONFIRM',
            entityType: 'Booking',
            entityId: booking.id,
            oldValues: { status: 'PENDING' },
            newValues: { status: 'CONFIRMED' },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return this.enrichBooking(updatedBooking);
    }
    static async cancelBooking(id, userId, companyId) {
        const booking = await prisma_1.default.booking.findUnique({ where: { id } });
        if (!booking)
            throw new Error('BOOKING_NOT_FOUND');
        if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
            throw new Error('BOOKING_CANNOT_BE_CANCELLED');
        }
        const updatedBooking = await prisma_1.default.booking.update({
            where: { id },
            data: { status: 'CANCELLED' },
            include: {
                customer: true,
                vehicle: true,
                driver: true,
                services: true,
            },
        });
        const otherBookings = await prisma_1.default.booking.count({
            where: {
                vehicle_id: booking.vehicle_id,
                id: { not: id },
                status: { in: ['CONFIRMED', 'ACTIVE'] },
            },
        });
        if (otherBookings === 0) {
            await prisma_1.default.vehicle.update({
                where: { id: booking.vehicle_id },
                data: { status: 'AVAILABLE' },
            });
        }
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'CANCEL',
            entityType: 'Booking',
            entityId: booking.id,
            oldValues: { status: booking.status },
            newValues: { status: 'CANCELLED' },
            ipAddress: 'system',
            userAgent: 'system',
        });
        return this.enrichBooking(updatedBooking);
    }
    static async addService(bookingId, data, userId, companyId) {
        const booking = await prisma_1.default.booking.findUnique({ where: { id: bookingId } });
        if (!booking)
            throw new Error('BOOKING_NOT_FOUND');
        if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
            throw new Error('BOOKING_CANNOT_BE_MODIFIED');
        }
        const service = await prisma_1.default.bookingService.create({
            data: {
                booking_id: bookingId,
                name: `${data.serviceType}: ${data.serviceName}`,
                price: data.price,
            },
        });
        const newEstimatedCost = Number(booking.estimated_cost) + Number(data.price);
        await prisma_1.default.booking.update({
            where: { id: bookingId },
            data: { estimated_cost: newEstimatedCost },
        });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'ADD_SERVICE',
            entityType: 'Booking',
            entityId: booking.id,
            newValues: service,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return service;
    }
    static async removeService(serviceId, userId, companyId) {
        const service = await prisma_1.default.bookingService.findUnique({
            where: { id: serviceId },
            include: { booking: true },
        });
        if (!service)
            throw new Error('SERVICE_NOT_FOUND');
        if (!['PENDING', 'CONFIRMED'].includes(service.booking.status)) {
            throw new Error('BOOKING_CANNOT_BE_MODIFIED');
        }
        const newEstimatedCost = Number(service.booking.estimated_cost) - Number(service.price);
        await prisma_1.default.booking.update({
            where: { id: service.booking_id },
            data: { estimated_cost: newEstimatedCost },
        });
        await prisma_1.default.bookingService.delete({ where: { id: serviceId } });
        await audit_service_1.AuditService.log({
            userId,
            companyId,
            action: 'REMOVE_SERVICE',
            entityType: 'Booking',
            entityId: service.booking_id,
            oldValues: service,
            ipAddress: 'system',
            userAgent: 'system',
        });
        return { message: 'Service removed successfully' };
    }
    static async getOverdueBookings(companyId) {
        const now = new Date();
        return prisma_1.default.booking.findMany({
            where: {
                company_id: companyId,
                status: 'ACTIVE',
                end_date: { lt: now },
            },
            include: {
                customer: {
                    select: {
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                    },
                },
                vehicle: {
                    select: {
                        brand: true,
                        model: true,
                        plate_number: true,
                    },
                },
            },
            orderBy: { end_date: 'asc' },
        });
    }
}
exports.BookingService = BookingService;
//# sourceMappingURL=booking.service.js.map