/**
 * حالات الصحة
 */
export declare enum HealthStatus {
    HEALTHY = "healthy",
    DEGRADED = "degraded",
    UNHEALTHY = "unhealthy"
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
 * تنفيذ فحص الصحة الكامل
 */
export declare function performHealthCheck(includeStripeConnection?: boolean): Promise<HealthCheckResult>;
/**
 * فحص سريع (للـ liveness probe)
 */
export declare function quickHealthCheck(): {
    status: HealthStatus;
    timestamp: string;
};
/**
 * فحص الجاهزية (للـ readiness probe)
 */
export declare function readinessCheck(): Promise<{
    ready: boolean;
    status: HealthStatus;
    message?: string;
}>;
/**
 * Express middleware للـ health check
 */
export declare function healthCheckMiddleware(includeStripeConnection?: boolean): (req: any, res: any) => Promise<void>;
/**
 * Express middleware للـ liveness probe
 */
export declare function livenessProbe(req: any, res: any): void;
/**
 * Express middleware للـ readiness probe
 */
export declare function readinessProbe(req: any, res: any): Promise<void>;
declare const _default: {
    performHealthCheck: typeof performHealthCheck;
    quickHealthCheck: typeof quickHealthCheck;
    readinessCheck: typeof readinessCheck;
    healthCheckMiddleware: typeof healthCheckMiddleware;
    livenessProbe: typeof livenessProbe;
    readinessProbe: typeof readinessProbe;
    HealthStatus: typeof HealthStatus;
};
export default _default;
//# sourceMappingURL=health-check.d.ts.map