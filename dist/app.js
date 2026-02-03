"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const passport_1 = __importDefault(require("passport"));
const passport_2 = require("./config/passport");
const AppError_1 = require("./utils/AppError");
const error_middleware_1 = require("./middlewares/error.middleware");
// Routes
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const properties_routes_1 = __importDefault(require("./modules/properties/properties.routes"));
const users_routes_1 = __importDefault(require("./modules/users/users.routes"));
const app = (0, express_1.default)();
// Global Middlewares
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(passport_1.default.initialize());
// Passport Config
(0, passport_2.passportConfig)(passport_1.default);
// API Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/properties', properties_routes_1.default);
app.use('/api/users', users_routes_1.default);
// Root Route
app.get('/', (req, res) => {
    res.json({ message: 'Pehlay Ghar Backend is running' });
});
// Health Check
const database_1 = require("./config/database");
app.get('/health', async (req, res) => {
    try {
        await database_1.prisma.$queryRaw `SELECT 1`;
        res.json({ status: 'ok', database: 'connected' });
    }
    catch (error) {
        res.status(500).json({ status: 'error', database: 'disconnected', error: String(error) });
    }
});
// Handle Unhandled Routes
app.all(/(.*)/, (req, res, next) => {
    next(new AppError_1.AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});
// Global Error Handler
app.use(error_middleware_1.globalErrorHandler);
exports.default = app;
