"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const __1 = require("..");
const router = (0, express_1.Router)();
/**
 * GET /api/health
 * فحص صحة النظام السريع
 */
router.get('/', async (_req, res) => {
    try {
        const health = await (0, __1.performHealthCheck)(false); // بدون فحص اتصال Stripe للسرعة
        const statusCode = health.status === __1.HealthStatus.HEALTHY ? 200 :
            health.status === __1.HealthStatus.DEGRADED ? 200 : 503;
        res.status(statusCode).json(health);
    }
    catch (error) {
        console.error('❌ Health check error:', error);
        res.status(503).json({
            status: __1.HealthStatus.UNHEALTHY,
            error: error instanceof Error ? error.message : 'Health check failed',
        });
    }
});
/**
 * GET /api/health/full
 * فحص صحة النظام الكامل
 */
router.get('/full', async (_req, res) => {
    try {
        const health = await (0, __1.performHealthCheck)();
        const statusCode = health.status === __1.HealthStatus.HEALTHY ? 200 :
            health.status === __1.HealthStatus.DEGRADED ? 200 : 503;
        res.status(statusCode).json(health);
    }
    catch (error) {
        console.error('❌ Full health check error:', error);
        res.status(503).json({
            status: __1.HealthStatus.UNHEALTHY,
            error: error instanceof Error ? error.message : 'Health check failed',
        });
    }
});
/**
 * GET /api/health/ready
 * فحص جاهزية النظام (Readiness Probe)
 */
router.get('/ready', async (_req, res) => {
    try {
        const health = await (0, __1.performHealthCheck)(false);
        if (health.status === __1.HealthStatus.UNHEALTHY) {
            res.status(503).json({ ready: false, reason: 'System is unhealthy' });
            return;
        }
        res.status(200).json({ ready: true });
    }
    catch (error) {
        res.status(503).json({ ready: false, reason: 'Health check failed' });
    }
});
/**
 * GET /api/health/live
 * فحص حياة النظام (Liveness Probe)
 */
router.get('/live', (_req, res) => {
    // Liveness probe بسيط - إذا وصل الطلب، النظام حي
    res.status(200).json({ alive: true, timestamp: new Date().toISOString() });
});
exports.default = router;
//# sourceMappingURL=health.routes.js.map