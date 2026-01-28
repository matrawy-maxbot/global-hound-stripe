/**
 * نظام Logger متقدم
 * يدعم مستويات مختلفة من التسجيل مع تنسيق جميل
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  NONE = 4,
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
const levelIcons: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: '🔍',
  [LogLevel.INFO]: '✅',
  [LogLevel.WARN]: '⚠️',
  [LogLevel.ERROR]: '❌',
  [LogLevel.NONE]: '',
};

/**
 * ألوان المستويات
 */
const levelColors: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: colors.gray,
  [LogLevel.INFO]: colors.green,
  [LogLevel.WARN]: colors.yellow,
  [LogLevel.ERROR]: colors.red,
  [LogLevel.NONE]: colors.reset,
};

/**
 * أسماء المستويات
 */
const levelNames: Record<LogLevel, string> = {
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
  private level: LogLevel;
  private context: string;
  private enableColors: boolean;
  private enableTimestamp: boolean;
  private enableJson: boolean;
  private static instance: Logger;
  private logHistory: LogEntry[] = [];
  private maxHistorySize: number = 1000;

  constructor(options: LoggerOptions = {}) {
    this.level = options.level ?? this.getDefaultLevel();
    this.context = options.context || 'Stripe';
    this.enableColors = options.enableColors ?? process.env.NODE_ENV !== 'production';
    this.enableTimestamp = options.enableTimestamp ?? true;
    this.enableJson = options.enableJson ?? process.env.NODE_ENV === 'production';
  }

  /**
   * الحصول على مستوى التسجيل الافتراضي
   */
  private getDefaultLevel(): LogLevel {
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
  static getInstance(options?: LoggerOptions): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(options);
    }
    return Logger.instance;
  }

  /**
   * إنشاء logger فرعي مع context مختلف
   */
  child(context: string): Logger {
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
  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * تنسيق الرسالة
   */
  private formatMessage(level: LogLevel, message: string, data?: any): string {
    if (this.enableJson) {
      return JSON.stringify({
        timestamp: this.formatTimestamp(),
        level: levelNames[level],
        context: this.context,
        message,
        ...(data && { data }),
      });
    }

    const parts: string[] = [];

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
  private log(level: LogLevel, message: string, data?: any, error?: Error): void {
    if (level < this.level) {
      return;
    }

    // حفظ في السجل
    const entry: LogEntry = {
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
  private addToHistory(entry: LogEntry): void {
    this.logHistory.push(entry);
    if (this.logHistory.length > this.maxHistorySize) {
      this.logHistory.shift();
    }
  }

  /**
   * Debug level
   */
  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  /**
   * Info level
   */
  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }

  /**
   * Warn level
   */
  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }

  /**
   * Error level
   */
  error(message: string, error?: Error | any, data?: any): void {
    const err = error instanceof Error ? error : undefined;
    const errorData = error instanceof Error ? { message: error.message } : error;
    this.log(LogLevel.ERROR, message, { ...errorData, ...data }, err);
  }

  /**
   * تسجيل بداية عملية
   */
  startOperation(operationName: string, data?: any): { end: (result?: any) => void } {
    const startTime = Date.now();
    this.debug(`Starting: ${operationName}`, data);

    return {
      end: (result?: any) => {
        const duration = Date.now() - startTime;
        this.info(`Completed: ${operationName} (${duration}ms)`, result);
      },
    };
  }

  /**
   * الحصول على السجل التاريخي
   */
  getHistory(level?: LogLevel): LogEntry[] {
    if (level === undefined) {
      return [...this.logHistory];
    }
    return this.logHistory.filter((entry) => entry.level >= level);
  }

  /**
   * مسح السجل التاريخي
   */
  clearHistory(): void {
    this.logHistory = [];
  }

  /**
   * تغيير مستوى التسجيل
   */
  setLevel(level: LogLevel): void {
    this.level = level;
  }

  /**
   * الحصول على مستوى التسجيل الحالي
   */
  getLevel(): LogLevel {
    return this.level;
  }
}

// إنشاء logger افتراضي
export const logger = Logger.getInstance();

// تصدير loggers فرعية للخدمات المختلفة
export const paymentLogger = logger.child('Payment');
export const customerLogger = logger.child('Customer');
export const subscriptionLogger = logger.child('Subscription');
export const webhookLogger = logger.child('Webhook');
export const balanceLogger = logger.child('Balance');
export const refundLogger = logger.child('Refund');

export { Logger };

export default logger;
