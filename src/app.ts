import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Import from stripe v1 module
import { stripe, config } from './stripe/v1';

// Import routes
import routes from './stripe/v1/routes';

// Load environment variables (already loaded in config, but ensure .env path is correct)
dotenv.config({ path: resolve(__dirname, '../.env') });

// Create Express application
const app = express();

// ============================================================================
// Middleware Setup
// ============================================================================

// Parse JSON bodies FIRST before any other middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static assets
app.use(express.static(config.server.staticDir));

// Request logging middleware
app.use((req: Request, _res: Response, next: NextFunction): void => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Cookie parser middleware (inline implementation to avoid type issues)
app.use((req: Request, _res: Response, next: NextFunction): void => {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const key = parts[0].trim();
      const value = parts.slice(1).join('=').trim();
      if (key) {
        req.cookies[key] = decodeURIComponent(value);
      }
    });
  }
  
  next();
});

// CORS middleware
app.use((req: Request, res: Response, next: NextFunction): void => {
  res.header('Access-Control-Allow-Origin', config.cors.origin);
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Idempotency-Key, X-Idempotency-Key');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Credentials', String(config.cors.credentials));

  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
});

// Detailed request logging middleware
app.use((req: Request, _res: Response, next: NextFunction): void => {
  console.log(`\n📨 [${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Body:', req.body);
  console.log('Params:', req.params);
  next();
});

// ============================================================================
// API Routes - استخدام الـ Routes المنظمة
// ============================================================================
app.use('/api', routes);

// ============================================================================
// Type Extensions
// ============================================================================

// Extend Express Request type to include cookies
declare global {
  namespace Express {
    interface Request {
      cookies: Record<string, string>;
    }
  }
}

export { app, stripe };
