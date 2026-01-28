"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateConfig = validateConfig;
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
// تحميل المتغيرات البيئية
// المسار يعمل لكل من src و dist
const envPath = path.resolve(__dirname, '../../../../.env');
dotenv.config({ path: envPath });
/**
 * التحقق من وجود متغير بيئي
 */
function getEnvVariable(key, required = true) {
    const value = process.env[key];
    if (!value && required) {
        throw new Error(`❌ Environment variable ${key} is not set. Please check your .env file.`);
    }
    return value || '';
}
/**
 * إعدادات التطبيق من المتغيرات البيئية
 */
exports.config = {
    // Stripe Configuration
    stripe: {
        secretKey: getEnvVariable('STRIPE_SECRET_KEY'),
        publishableKey: getEnvVariable('STRIPE_PUBLISHABLE_KEY'),
        webhookSecret: getEnvVariable('STRIPE_WEBHOOK_SECRET', false),
        apiVersion: '2024-09-30.acacia',
    },
    // Server Configuration
    server: {
        port: parseInt(getEnvVariable('PORT', false) || '4242', 10),
        staticDir: getEnvVariable('STATIC_DIR', false) || 'public',
        nodeEnv: getEnvVariable('NODE_ENV', false) || 'development',
    },
    // CORS Configuration
    cors: {
        origin: getEnvVariable('CORS_ORIGIN', false) || 'http://localhost:3000',
        credentials: true,
    },
    // Cookie Configuration
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    },
    // Redis Configuration
    redis: {
        host: getEnvVariable('REDIS_HOST', false) || 'localhost',
        port: parseInt(getEnvVariable('REDIS_PORT', false) || '6379', 10),
        password: getEnvVariable('REDIS_PASSWORD', false) || '',
        db: parseInt(getEnvVariable('REDIS_DB', false) || '0', 10),
    },
};
/**
 * التحقق من جميع الإعدادات المطلوبة
 */
function validateConfig() {
    const requiredVars = [
        'STRIPE_SECRET_KEY',
        'STRIPE_PUBLISHABLE_KEY',
    ];
    const missing = [];
    for (const varName of requiredVars) {
        if (!process.env[varName]) {
            missing.push(varName);
        }
    }
    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:');
        missing.forEach((varName) => {
            console.error(`   - ${varName}`);
        });
        console.error('\nPlease configure your .env file. See .env.example for reference.');
        throw new Error('Configuration validation failed');
    }
    console.log('✅ Configuration validated successfully');
}
// التحقق التلقائي عند التحميل
if (process.env.NODE_ENV !== 'test') {
    try {
        validateConfig();
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
}
exports.default = exports.config;
//# sourceMappingURL=index.js.map