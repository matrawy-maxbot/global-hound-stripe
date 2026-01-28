import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { config } from '../config';
import { logger } from './logger';
import { getAllCacheStats } from './cache';

/**
 * حالات الصحة
 */
export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
}

/**
 * نتيجة فحص مكون
 */
export interface ComponentHealth {
  name: string;
  status: HealthStatus;
  message?: string;
  latency?: number;
  details?: any;
}

/**
 * نتيجة فحص الصحة الكاملة
 */
export interface HealthCheckResult {
  status: HealthStatus;
  timestamp: string;
  uptime: number;
  version: string;
  components: ComponentHealth[];
  cacheStats?: Record<string, any>;
}

/**
 * وقت بدء التطبيق
 */
const startTime = Date.now();

/**
 * فحص اتصال Stripe
 */
async function checkStripeConnection(): Promise<ComponentHealth> {
  const componentName = 'Stripe API';
  const startMs = Date.now();

  try {
    // محاولة جلب balance كفحص سريع للاتصال
    await stripe.balance.retrieve();

    const latency = Date.now() - startMs;

    return {
      name: componentName,
      status: latency < 2000 ? HealthStatus.HEALTHY : HealthStatus.DEGRADED,
      message: 'Connected successfully',
      latency,
      details: {
        apiVersion: config.stripe.apiVersion,
        livemode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_live'),
      },
    };
  } catch (error) {
    const latency = Date.now() - startMs;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Stripe health check failed', error);

    return {
      name: componentName,
      status: HealthStatus.UNHEALTHY,
      message: `Connection failed: ${errorMessage}`,
      latency,
    };
  }
}

/**
 * فحص إعدادات Stripe
 */
function checkStripeConfig(): ComponentHealth {
  const componentName = 'Stripe Configuration';
  const issues: string[] = [];

  if (!config.stripe.secretKey) {
    issues.push('Secret key is missing');
  }

  if (!config.stripe.publishableKey) {
    issues.push('Publishable key is missing');
  }

  if (!config.stripe.webhookSecret) {
    issues.push('Webhook secret is missing (webhooks may not work)');
  }

  if (issues.length === 0) {
    return {
      name: componentName,
      status: HealthStatus.HEALTHY,
      message: 'All configuration present',
      details: {
        hasSecretKey: !!config.stripe.secretKey,
        hasPublishableKey: !!config.stripe.publishableKey,
        hasWebhookSecret: !!config.stripe.webhookSecret,
        environment: config.server.nodeEnv,
      },
    };
  }

  return {
    name: componentName,
    status: issues.some((i) => i.includes('Secret key') || i.includes('Publishable key'))
      ? HealthStatus.UNHEALTHY
      : HealthStatus.DEGRADED,
    message: issues.join('; '),
  };
}

/**
 * فحص الذاكرة
 */
function checkMemory(): ComponentHealth {
  const componentName = 'Memory';
  const memoryUsage = process.memoryUsage();
  const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);
  const heapPercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;

  let status: HealthStatus;
  let message: string;

  if (heapPercentage < 70) {
    status = HealthStatus.HEALTHY;
    message = 'Memory usage is normal';
  } else if (heapPercentage < 85) {
    status = HealthStatus.DEGRADED;
    message = 'Memory usage is elevated';
  } else {
    status = HealthStatus.UNHEALTHY;
    message = 'Memory usage is critical';
  }

  return {
    name: componentName,
    status,
    message,
    details: {
      heapUsed: `${heapUsedMB} MB`,
      heapTotal: `${heapTotalMB} MB`,
      heapPercentage: `${heapPercentage.toFixed(1)}%`,
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
      external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`,
    },
  };
}

/**
 * فحص Cache
 */
function checkCache(): ComponentHealth {
  const componentName = 'Cache';
  const stats = getAllCacheStats();

  const totalEntries = Object.values(stats).reduce((sum, s) => sum + s.size, 0);
  const avgHitRate =
    Object.values(stats).reduce((sum, s) => sum + s.hitRate, 0) /
    Object.keys(stats).length;

  return {
    name: componentName,
    status: avgHitRate > 0.5 || totalEntries === 0 ? HealthStatus.HEALTHY : HealthStatus.DEGRADED,
    message: `Total entries: ${totalEntries}, Avg hit rate: ${(avgHitRate * 100).toFixed(1)}%`,
    details: stats,
  };
}

/**
 * تحديد الحالة العامة
 */
function determineOverallStatus(components: ComponentHealth[]): HealthStatus {
  const hasUnhealthy = components.some((c) => c.status === HealthStatus.UNHEALTHY);
  const hasDegraded = components.some((c) => c.status === HealthStatus.DEGRADED);

  if (hasUnhealthy) {
    return HealthStatus.UNHEALTHY;
  }

  if (hasDegraded) {
    return HealthStatus.DEGRADED;
  }

  return HealthStatus.HEALTHY;
}

/**
 * تنفيذ فحص الصحة الكامل
 */
export async function performHealthCheck(
  includeStripeConnection: boolean = true
): Promise<HealthCheckResult> {
  const components: ComponentHealth[] = [];

  // فحص الإعدادات
  components.push(checkStripeConfig());

  // فحص الذاكرة
  components.push(checkMemory());

  // فحص Cache
  components.push(checkCache());

  // فحص اتصال Stripe (اختياري لأنه قد يكون بطيء)
  if (includeStripeConnection) {
    components.push(await checkStripeConnection());
  }

  return {
    status: determineOverallStatus(components),
    timestamp: new Date().toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1000),
    version: '1.0.0',
    components,
    cacheStats: getAllCacheStats(),
  };
}

/**
 * فحص سريع (للـ liveness probe)
 */
export function quickHealthCheck(): { status: HealthStatus; timestamp: string } {
  return {
    status: HealthStatus.HEALTHY,
    timestamp: new Date().toISOString(),
  };
}

/**
 * فحص الجاهزية (للـ readiness probe)
 */
export async function readinessCheck(): Promise<{
  ready: boolean;
  status: HealthStatus;
  message?: string;
}> {
  try {
    // فحص سريع لـ Stripe
    await stripe.balance.retrieve();

    return {
      ready: true,
      status: HealthStatus.HEALTHY,
      message: 'Service is ready',
    };
  } catch (error) {
    return {
      ready: false,
      status: HealthStatus.UNHEALTHY,
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Express middleware للـ health check
 */
export function healthCheckMiddleware(includeStripeConnection: boolean = false) {
  return async (req: any, res: any) => {
    try {
      const result = await performHealthCheck(includeStripeConnection);

      const statusCode =
        result.status === HealthStatus.HEALTHY
          ? 200
          : result.status === HealthStatus.DEGRADED
          ? 200
          : 503;

      res.status(statusCode).json(result);
    } catch (error) {
      res.status(500).json({
        status: HealthStatus.UNHEALTHY,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  };
}

/**
 * Express middleware للـ liveness probe
 */
export function livenessProbe(req: any, res: any): void {
  res.status(200).json(quickHealthCheck());
}

/**
 * Express middleware للـ readiness probe
 */
export async function readinessProbe(req: any, res: any): Promise<void> {
  const result = await readinessCheck();
  res.status(result.ready ? 200 : 503).json(result);
}

export default {
  performHealthCheck,
  quickHealthCheck,
  readinessCheck,
  healthCheckMiddleware,
  livenessProbe,
  readinessProbe,
  HealthStatus,
};
