import type { Request, Response, NextFunction } from 'express';
/**
 * Middleware للتعامل مع طلبات Webhook
 * يحافظ على الـ raw body للتحقق من التوقيع
 */
/**
 * التحقق من وجود توقيع Stripe
 */
export declare const validateStripeSignature: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware للحفاظ على raw body
 * ضروري للتحقق من توقيع Webhook
 */
export declare const rawBodyMiddleware: import("connect").NextHandleFunction;
/**
 * Middleware للتعامل مع أخطاء Webhook
 */
export declare const webhookErrorHandler: (error: Error, req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware لتسجيل طلبات Webhook
 */
export declare const webhookLogger: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Middleware للحد من معدل طلبات Webhook
 * مع تنظيف تلقائي للذاكرة لمنع Memory Leak
 */
export declare const webhookRateLimiter: (req: Request, res: Response, next: NextFunction) => void;
/**
 * تجميع جميع middlewares الـ Webhook
 */
export declare const webhookMiddleware: ((req: Request, res: Response, next: NextFunction) => void)[];
export default webhookMiddleware;
//# sourceMappingURL=webhook.middleware.d.ts.map