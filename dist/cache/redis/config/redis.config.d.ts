import Redis from 'ioredis';
import { EventEmitter } from 'events';
/**
 * خيارات مدير Redis
 */
export interface RedisQueueBatchManagerOptions {
    batchInterval?: number;
    getBatchInterval?: number;
    maxBatchSize?: number;
    getMaxBatchSize?: number;
    enableMetrics?: boolean;
}
/**
 * إحصائيات الأداء
 */
export interface QueueMetrics {
    totalSetOperations: number;
    totalGetOperations: number;
    totalDelOperations: number;
    totalBatches: number;
    averageBatchSize: number;
    lastBatchTime: number;
    totalProcessingTime: number;
}
/**
 * أحداث المدير
 */
export interface QueueManagerEvents {
    batchProcessed: (data: {
        operations: number;
        processingTime: number;
        timestamp: number;
    }) => void;
    error: (error: Error) => void;
}
/**
 * مدير طوابير Redis مع دعم Batch Processing
 * يدعم عمليات SET, GET, DELETE مع Pipeline لتحسين الأداء
 */
declare class RedisQueueBatchManager extends EventEmitter {
    private batchInterval;
    private getBatchInterval;
    private maxBatchSize;
    private getMaxBatchSize;
    private enableMetrics;
    private setQueue;
    private getQueue;
    private delQueue;
    private metrics;
    private client;
    private isRunning;
    private setDelProcessingInterval;
    private getProcessingInterval;
    constructor(options?: RedisQueueBatchManagerOptions);
    /**
     * بدء المعالج الدوري للطوابير
     */
    startBatchProcessor(): void;
    /**
     * إيقاف المعالج الدوري
     */
    stopBatchProcessor(): void;
    /**
     * تنظيف وضبط قيمة TTL
     */
    private sanitizeTtl;
    /**
     * إضافة عملية SET إلى الطابور
     */
    queueSet(key: string, value: unknown, ttl?: number): Promise<string>;
    /**
     * إضافة عملية GET إلى الطابور
     */
    queueGet<T = unknown>(key: string): Promise<T | null>;
    /**
     * إضافة عملية DELETE إلى الطابور
     */
    queueDel(key: string): Promise<number>;
    /**
     * معالجة جميع الطوابير
     */
    private processBatches;
    /**
     * معالجة دفعة عمليات SET
     */
    private processSetBatch;
    /**
     * معالجة دفعة عمليات GET
     */
    private processGetBatch;
    /**
     * معالجة دفعة عمليات DELETE
     */
    private processDelBatch;
    /**
     * تحديث إحصائيات الأداء
     */
    private updateMetrics;
    /**
     * الحصول على إحصائيات الأداء
     */
    getMetrics(): QueueMetrics & {
        queueSizes: {
            setQueue: number;
            getQueue: number;
            delQueue: number;
        };
        averageProcessingTime: number;
        operationsPerSecond: {
            set: number;
            get: number;
            del: number;
        };
    };
    /**
     * إغلاق النظام وتنظيف الموارد
     */
    shutdown(): Promise<void>;
    /**
     * الحصول على Redis Client
     */
    getRedisClient(): Redis;
}
export default RedisQueueBatchManager;
export { RedisQueueBatchManager };
//# sourceMappingURL=redis.config.d.ts.map