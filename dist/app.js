"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripe = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = require("path");
// Import from stripe v1 module
const v1_1 = require("./stripe/v1");
Object.defineProperty(exports, "stripe", { enumerable: true, get: function () { return v1_1.stripe; } });
// Import routes
const routes_1 = __importDefault(require("./stripe/v1/routes"));
// Load environment variables (already loaded in config, but ensure .env path is correct)
dotenv_1.default.config({ path: (0, path_1.resolve)(__dirname, '../.env') });
// Create Express application
const app = (0, express_1.default)();
exports.app = app;
// ============================================================================
// Middleware Setup
// ============================================================================
// Parse JSON bodies FIRST before any other middleware
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
// Serve static assets
app.use(express_1.default.static(v1_1.config.server.staticDir));
// Request logging middleware
app.use((req, _res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});
// Cookie parser middleware (inline implementation to avoid type issues)
app.use((req, _res, next) => {
    const cookieHeader = req.headers.cookie;
    req.cookies = {};
    if (cookieHeader) {
        cookieHeader.split(';').forEach((cookie) => {
            const parts = cookie.split('=');
            const key = parts[0].trim();
            const value = parts.slice(1).join('=').trim();
            if (key) {
                req.cookies[key] = decodeURIComponent(value);
            }
        });
    }
    next();
});
// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', v1_1.config.cors.origin);
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Idempotency-Key, X-Idempotency-Key');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Credentials', String(v1_1.config.cors.credentials));
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
    }
    next();
});
// Detailed request logging middleware
app.use((req, _res, next) => {
    console.log(`\n📨 [${new Date().toISOString()}] ${req.method} ${req.path}`);
    console.log('Body:', req.body);
    console.log('Params:', req.params);
    next();
});
// ============================================================================
// API Routes - استخدام الـ Routes المنظمة
// ============================================================================
app.use('/api', routes_1.default);
//# sourceMappingURL=app.js.map