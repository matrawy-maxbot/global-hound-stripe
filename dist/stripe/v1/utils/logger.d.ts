/**
 * نظام Logger متقدم
 * يدعم مستويات مختلفة من التسجيل مع تنسيق جميل
 */
export declare enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3,
    NONE = 4
}
export interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: Date;
    context?: string;
    data?: any;
    error?: Error;
}
export interface LoggerOptions {
    level?: LogLevel;
    context?: string;
    enableColors?: boolean;
    enableTimestamp?: boolean;
    enableJson?: boolean;
}
/**
 * Logger Class
 */
declare class Logger {
    private level;
    private context;
    private enableColors;
    private enableTimestamp;
    private enableJson;
    private static instance;
    private logHistory;
    private maxHistorySize;
    constructor(options?: LoggerOptions);
    /**
     * الحصول على مستوى التسجيل الافتراضي
     */
    private getDefaultLevel;
    /**
     * Singleton pattern
     */
    static getInstance(options?: LoggerOptions): Logger;
    /**
     * إنشاء logger فرعي مع context مختلف
     */
    child(context: string): Logger;
    /**
     * تنسيق الـ timestamp
     */
    private formatTimestamp;
    /**
     * تنسيق الرسالة
     */
    private formatMessage;
    /**
     * تسجيل الرسالة
     */
    private log;
    /**
     * إضافة للسجل التاريخي
     */
    private addToHistory;
    /**
     * Debug level
     */
    debug(message: string, data?: any): void;
    /**
     * Info level
     */
    info(message: string, data?: any): void;
    /**
     * Warn level
     */
    warn(message: string, data?: any): void;
    /**
     * Error level
     */
    error(message: string, error?: Error | any, data?: any): void;
    /**
     * تسجيل بداية عملية
     */
    startOperation(operationName: string, data?: any): {
        end: (result?: any) => void;
    };
    /**
     * الحصول على السجل التاريخي
     */
    getHistory(level?: LogLevel): LogEntry[];
    /**
     * مسح السجل التاريخي
     */
    clearHistory(): void;
    /**
     * تغيير مستوى التسجيل
     */
    setLevel(level: LogLevel): void;
    /**
     * الحصول على مستوى التسجيل الحالي
     */
    getLevel(): LogLevel;
}
export declare const logger: Logger;
export declare const paymentLogger: Logger;
export declare const customerLogger: Logger;
export declare const subscriptionLogger: Logger;
export declare const webhookLogger: Logger;
export declare const balanceLogger: Logger;
export declare const refundLogger: Logger;
export { Logger };
export default logger;
//# sourceMappingURL=logger.d.ts.map