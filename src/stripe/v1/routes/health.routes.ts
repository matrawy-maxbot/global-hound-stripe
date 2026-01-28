import { Router, Request, Response } from 'express';
import { performHealthCheck, quickHealthCheck, HealthStatus } from '..';

const router = Router();

/**
 * GET /api/health
 * فحص صحة النظام السريع
 */
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const health = await performHealthCheck(false); // بدون فحص اتصال Stripe للسرعة

    const statusCode = health.status === HealthStatus.HEALTHY ? 200 : 
                       health.status === HealthStatus.DEGRADED ? 200 : 503;

    res.status(statusCode).json(health);
  } catch (error) {
    console.error('❌ Health check error:', error);
    res.status(503).json({
      status: HealthStatus.UNHEALTHY,
      error: error instanceof Error ? error.message : 'Health check failed',
    });
  }
});

/**
 * GET /api/health/full
 * فحص صحة النظام الكامل
 */
router.get('/full', async (_req: Request, res: Response): Promise<void> => {
  try {
    const health = await performHealthCheck();

    const statusCode = health.status === HealthStatus.HEALTHY ? 200 : 
                       health.status === HealthStatus.DEGRADED ? 200 : 503;

    res.status(statusCode).json(health);
  } catch (error) {
    console.error('❌ Full health check error:', error);
    res.status(503).json({
      status: HealthStatus.UNHEALTHY,
      error: error instanceof Error ? error.message : 'Health check failed',
    });
  }
});

/**
 * GET /api/health/ready
 * فحص جاهزية النظام (Readiness Probe)
 */
router.get('/ready', async (_req: Request, res: Response): Promise<void> => {
  try {
    const health = await performHealthCheck(false);

    if (health.status === HealthStatus.UNHEALTHY) {
      res.status(503).json({ ready: false, reason: 'System is unhealthy' });
      return;
    }

    res.status(200).json({ ready: true });
  } catch (error) {
    res.status(503).json({ ready: false, reason: 'Health check failed' });
  }
});

/**
 * GET /api/health/live
 * فحص حياة النظام (Liveness Probe)
 */
router.get('/live', (_req: Request, res: Response): void => {
  // Liveness probe بسيط - إذا وصل الطلب، النظام حي
  res.status(200).json({ alive: true, timestamp: new Date().toISOString() });
});

export default router;
