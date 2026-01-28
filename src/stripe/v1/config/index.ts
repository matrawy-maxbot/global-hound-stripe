import * as dotenv from 'dotenv';
import * as path from 'path';

// تحميل المتغيرات البيئية
// المسار يعمل لكل من src و dist
const envPath = path.resolve(__dirname, '../../../../.env');
dotenv.config({ path: envPath });

/**
 * التحقق من وجود متغير بيئي
 */
function getEnvVariable(key: string, required: boolean = true): string {
  const value = process.env[key];

  if (!value && required) {
    throw new Error(
      `❌ Environment variable ${key} is not set. Please check your .env file.`
    );
  }

  return value || '';
}

/**
 * إعدادات التطبيق من المتغيرات البيئية
 */
export const config = {
  // Stripe Configuration
  stripe: {
    secretKey: getEnvVariable('STRIPE_SECRET_KEY'),
    publishableKey: getEnvVariable('STRIPE_PUBLISHABLE_KEY'),
    webhookSecret: getEnvVariable('STRIPE_WEBHOOK_SECRET', false),
    apiVersion: '2024-09-30.acacia' as const,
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
    sameSite: 'strict' as const,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  },

  // Redis Configuration
  redis: {
    host: getEnvVariable('REDIS_HOST', false) || 'localhost',
    port: parseInt(getEnvVariable('REDIS_PORT', false) || '6379', 10),
    password: getEnvVariable('REDIS_PASSWORD', false) || '',
    db: parseInt(getEnvVariable('REDIS_DB', false) || '0', 10),
  },

} as const;

/**
 * التحقق من جميع الإعدادات المطلوبة
 */
export function validateConfig(): void {
  const requiredVars = [
    'STRIPE_SECRET_KEY',
    'STRIPE_PUBLISHABLE_KEY',
  ];

  const missing: string[] = [];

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
    console.error(
      '\nPlease configure your .env file. See .env.example for reference.'
    );
    throw new Error('Configuration validation failed');
  }

  console.log('✅ Configuration validated successfully');
}

// التحقق التلقائي عند التحميل
if (process.env.NODE_ENV !== 'test') {
  try {
    validateConfig();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

export default config;