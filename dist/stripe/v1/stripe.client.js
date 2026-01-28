"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeClient = exports.stripe = void 0;
const stripe_1 = __importDefault(require("stripe"));
const config_1 = require("./config");
/**
 * Stripe Client Singleton
 * تهيئة واحدة لـ Stripe client تُستخدم في كل التطبيق
 */
class StripeClient {
    /**
     * الحصول على Stripe instance (Singleton Pattern)
     */
    static getInstance() {
        if (!StripeClient.instance) {
            if (!config_1.config.stripe.secretKey) {
                throw new Error('STRIPE_SECRET_KEY is not configured. Please check your .env file.');
            }
            StripeClient.instance = new stripe_1.default(config_1.config.stripe.secretKey, {
                apiVersion: '2024-09-30.acacia',
                appInfo: {
                    name: 'Subscription Use Cases Sample',
                    version: '0.0.1',
                    url: 'https://mohammed-elkhodari-portfolio.vercel.app',
                },
                typescript: true,
            });
            console.log('✅ Stripe Client initialized successfully');
        }
        return StripeClient.instance;
    }
    /**
     * إعادة تعيين الـ instance (مفيد للاختبارات)
     */
    static reset() {
        StripeClient.instance = null;
    }
}
exports.StripeClient = StripeClient;
StripeClient.instance = null;
// تصدير الـ instance
exports.stripe = StripeClient.getInstance();
//# sourceMappingURL=stripe.client.js.map