"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const config_1 = require("./config");
const rateLimit_1 = require("./middleware/rateLimit");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const company_routes_1 = __importDefault(require("./routes/company.routes"));
const branch_routes_1 = __importDefault(require("./routes/branch.routes"));
const vehicle_routes_1 = __importDefault(require("./routes/vehicle.routes"));
const customer_routes_1 = __importDefault(require("./routes/customer.routes"));
const driver_routes_1 = __importDefault(require("./routes/driver.routes"));
const booking_routes_1 = __importDefault(require("./routes/booking.routes"));
const rental_routes_1 = __importDefault(require("./routes/rental.routes"));
const financial_routes_1 = __importDefault(require("./routes/financial.routes"));
const maintenance_routes_1 = __importDefault(require("./routes/maintenance.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
const employee_routes_1 = __importDefault(require("./routes/employee.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const document_routes_1 = __importDefault(require("./routes/document.routes"));
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin: config_1.config.cors.origin, credentials: true }));
// Body parsing middleware
app.use(express_1.default.json({ limit: '5mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '5mb' }));
app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Root endpoint
app.get('/', (_req, res) => {
    res.json({
        name: 'Car Rental Management SaaS API',
        version: '1.0.0',
        status: 'running',
    });
});
// API Routes
app.use('/api/auth', rateLimit_1.authLimiter, auth_routes_1.default);
app.use('/api/companies', rateLimit_1.apiLimiter, company_routes_1.default);
app.use('/api/branches', rateLimit_1.apiLimiter, branch_routes_1.default);
app.use('/api/vehicles', rateLimit_1.apiLimiter, vehicle_routes_1.default);
app.use('/api/customers', rateLimit_1.apiLimiter, customer_routes_1.default);
app.use('/api/drivers', rateLimit_1.apiLimiter, driver_routes_1.default);
app.use('/api/bookings', rateLimit_1.apiLimiter, booking_routes_1.default);
app.use('/api/rentals', rateLimit_1.apiLimiter, rental_routes_1.default);
app.use('/api/financial', rateLimit_1.apiLimiter, financial_routes_1.default);
app.use('/api/maintenance', rateLimit_1.apiLimiter, maintenance_routes_1.default);
app.use('/api/analytics', rateLimit_1.apiLimiter, analytics_routes_1.default);
app.use('/api/employees', rateLimit_1.apiLimiter, employee_routes_1.default);
app.use('/api/notifications', rateLimit_1.apiLimiter, notification_routes_1.default);
app.use('/api/documents', rateLimit_1.apiLimiter, document_routes_1.default);
// Start server
const PORT = config_1.config.server.port;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${config_1.config.server.nodeEnv}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth`);
    console.log(`🏢 Company endpoints: http://localhost:${PORT}/api/companies`);
    console.log(`🏪 Branch endpoints: http://localhost:${PORT}/api/branches`);
    console.log(`🚗 Vehicle endpoints: http://localhost:${PORT}/api/vehicles`);
    console.log(`👤 Customer endpoints: http://localhost:${PORT}/api/customers`);
    console.log(`🚙 Driver endpoints: http://localhost:${PORT}/api/drivers`);
    console.log(`📅 Booking endpoints: http://localhost:${PORT}/api/bookings`);
    console.log(`🚘 Rental endpoints: http://localhost:${PORT}/api/rentals`);
    console.log(`💰 Financial endpoints: http://localhost:${PORT}/api/financial`);
    console.log(`🔧 Maintenance endpoints: http://localhost:${PORT}/api/maintenance`);
    console.log(`📊 Analytics endpoints: http://localhost:${PORT}/api/analytics`);
    console.log(`👥 Employee endpoints: http://localhost:${PORT}/api/employees`);
    console.log(`🔔 Notification endpoints: http://localhost:${PORT}/api/notifications`);
    console.log(`📄 Document endpoints: http://localhost:${PORT}/api/documents`);
});
exports.default = app;
//# sourceMappingURL=index.js.map