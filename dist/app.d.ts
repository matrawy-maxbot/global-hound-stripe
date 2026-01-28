import { stripe } from './stripe/v1';
declare const app: import("express-serve-static-core").Express;
declare global {
    namespace Express {
        interface Request {
            cookies: Record<string, string>;
        }
    }
}
export { app, stripe };
//# sourceMappingURL=app.d.ts.map