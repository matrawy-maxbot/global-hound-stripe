"use strict";
/**
 * نظام Logger متقدم
 * يدعم مستويات مختلفة من التسجيل مع تنسيق جميل
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = exports.refundLogger = exports.balanceLogger = exports.webhookLogger = exports.subscriptionLogger = exports.customerLogger = exports.paymentLogger = exports.logger = exports.LogLevel = void 0;
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
    LogLevel[LogLevel["NONE"] = 4] = "NONE";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
/**
 * ألوان للـ Console
 */
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    gray: '\x1b[90m',
};
/**
 * أيقونات للمستويات
 */
const levelIcons = {
    [LogLevel.DEBUG]: '🔍',
    [LogLevel.INFO]: '✅',
    [LogLevel.WARN]: '⚠️',
    [LogLevel.ERROR]: '❌',
    [LogLevel.NONE]: '',
};
/**
 * ألوان المستويات
 */
const levelColors = {
    [LogLevel.DEBUG]: colors.gray,
    [LogLevel.INFO]: colors.green,
    [LogLevel.WARN]: colors.yellow,
    [LogLevel.ERROR]: colors.red,
    [LogLevel.NONE]: colors.reset,
};
/**
 * أسماء المستويات
 */
const levelNames = {
    [LogLevel.DEBUG]: 'DEBUG',
    [LogLevel.INFO]: 'INFO',
    [LogLevel.WARN]: 'WARN',
    [LogLevel.ERROR]: 'ERROR',
    [LogLevel.NONE]: 'NONE',
};
/**
 * Logger Class
 */
class Logger {
    constructor(options = {}) {
        this.logHistory = [];
        this.maxHistorySize = 1000;
        this.level = options.level ?? this.getDefaultLevel();
        this.context = options.context || 'Stripe';
        this.enableColors = options.enableColors ?? process.env.NODE_ENV !== 'production';
        this.enableTimestamp = options.enableTimestamp ?? true;
        this.enableJson = options.enableJson ?? process.env.NODE_ENV === 'production';
    }
    /**
     * الحصول على مستوى التسجيل الافتراضي
     */
    getDefaultLevel() {
        const envLevel = process.env.LOG_LEVEL?.toUpperCase();
        switch (envLevel) {
            case 'DEBUG':
                return LogLevel.DEBUG;
            case 'INFO':
                return LogLevel.INFO;
            case 'WARN':
                return LogLevel.WARN;
            case 'ERROR':
                return LogLevel.ERROR;
            case 'NONE':
                return LogLevel.NONE;
            default:
                return process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG;
        }
    }
    /**
     * Singleton pattern
     */
    static getInstance(options) {
        if (!Logger.instance) {
            Logger.instance = new Logger(options);
        }
        return Logger.instance;
    }
    /**
     * إنشاء logger فرعي مع context مختلف
     */
    child(context) {
        return new Logger({
            level: this.level,
            context: `${this.context}:${context}`,
            enableColors: this.enableColors,
            enableTimestamp: this.enableTimestamp,
            enableJson: this.enableJson,
        });
    }
    /**
     * تنسيق الـ timestamp
     */
    formatTimestamp() {
        return new Date().toISOString();
    }
    /**
     * تنسيق الرسالة
     */
    formatMessage(level, message, data) {
        if (this.enableJson) {
            return JSON.stringify({
                timestamp: this.formatTimestamp(),
                level: levelNames[level],
                context: this.context,
                message,
                ...(data && { data }),
            });
        }
        const parts = [];
        if (this.enableTimestamp) {
            const timestamp = this.enableColors
                ? `${colors.gray}[${this.formatTimestamp()}]${colors.reset}`
                : `[${this.formatTimestamp()}]`;
            parts.push(timestamp);
        }
        const icon = levelIcons[level];
        const levelColor = this.enableColors ? levelColors[level] : '';
        const reset = this.enableColors ? colors.reset : '';
        const levelStr = `${levelColor}[${levelNames[level]}]${reset}`;
        parts.push(icon, levelStr);
        if (this.context) {
            const contextColor = this.enableColors ? colors.cyan : '';
            parts.push(`${contextColor}[${this.context}]${reset}`);
        }
        parts.push(message);
        if (data !== undefined) {
            const dataStr = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data);
            parts.push(`\n${colors.dim}${dataStr}${reset}`);
        }
        return parts.join(' ');
    }
    /**
     * تسجيل الرسالة
     */
    log(level, message, data, error) {
        if (level < this.level) {
            return;
        }
        // حفظ في السجل
        const entry = {
            level,
            message,
            timestamp: new Date(),
            context: this.context,
            data,
            error,
        };
        this.addToHistory(entry);
        const formattedMessage = this.formatMessage(level, message, data);
        switch (level) {
            case LogLevel.DEBUG:
                console.debug(formattedMessage);
                break;
            case LogLevel.INFO:
                console.info(formattedMessage);
                break;
            case LogLevel.WARN:
                console.warn(formattedMessage);
                break;
            case LogLevel.ERROR:
                console.error(formattedMessage);
                if (error?.stack) {
                    console.error(error.stack);
                }
                break;
        }
    }
    /**
     * إضافة للسجل التاريخي
     */
    addToHistory(entry) {
        this.logHistory.push(entry);
        if (this.logHistory.length > this.maxHistorySize) {
            this.logHistory.shift();
        }
    }
    /**
     * Debug level
     */
    debug(message, data) {
        this.log(LogLevel.DEBUG, message, data);
    }
    /**
     * Info level
     */
    info(message, data) {
        this.log(LogLevel.INFO, message, data);
    }
    /**
     * Warn level
     */
    warn(message, data) {
        this.log(LogLevel.WARN, message, data);
    }
    /**
     * Error level
     */
    error(message, error, data) {
        const err = error instanceof Error ? error : undefined;
        const errorData = error instanceof Error ? { message: error.message } : error;
        this.log(LogLevel.ERROR, message, { ...errorData, ...data }, err);
    }
    /**
     * تسجيل بداية عملية
     */
    startOperation(operationName, data) {
        const startTime = Date.now();
        this.debug(`Starting: ${operationName}`, data);
        return {
            end: (result) => {
                const duration = Date.now() - startTime;
                this.info(`Completed: ${operationName} (${duration}ms)`, result);
            },
        };
    }
    /**
     * الحصول على السجل التاريخي
     */
    getHistory(level) {
        if (level === undefined) {
            return [...this.logHistory];
        }
        return this.logHistory.filter((entry) => entry.level >= level);
    }
    /**
     * مسح السجل التاريخي
     */
    clearHistory() {
        this.logHistory = [];
    }
    /**
     * تغيير مستوى التسجيل
     */
    setLevel(level) {
        this.level = level;
    }
    /**
     * الحصول على مستوى التسجيل الحالي
     */
    getLevel() {
        return this.level;
    }
}
exports.Logger = Logger;
// إنشاء logger افتراضي
exports.logger = Logger.getInstance();
// تصدير loggers فرعية للخدمات المختلفة
exports.paymentLogger = exports.logger.child('Payment');
exports.customerLogger = exports.logger.child('Customer');
exports.subscriptionLogger = exports.logger.child('Subscription');
exports.webhookLogger = exports.logger.child('Webhook');
exports.balanceLogger = exports.logger.child('Balance');
exports.refundLogger = exports.logger.child('Refund');
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map