/**
 * إعدادات التطبيق من المتغيرات البيئية
 */
export declare const config: {
    readonly stripe: {
        readonly secretKey: string;
        readonly publishableKey: string;
        readonly webhookSecret: string;
        readonly apiVersion: "2024-09-30.acacia";
    };
    readonly server: {
        readonly port: number;
        readonly staticDir: string;
        readonly nodeEnv: string;
    };
    readonly cors: {
        readonly origin: string;
        readonly credentials: true;
    };
    readonly cookie: {
        readonly httpOnly: true;
        readonly secure: boolean;
        readonly sameSite: "strict";
        readonly maxAge: number;
    };
    readonly redis: {
        readonly host: string;
        readonly port: number;
        readonly password: string;
        readonly db: number;
    };
};
/**
 * التحقق من جميع الإعدادات المطلوبة
 */
export declare function validateConfig(): void;
export default config;
//# sourceMappingURL=index.d.ts.map