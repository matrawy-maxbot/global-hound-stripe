import { SupportedCurrency, SubscriptionStatus } from '../config/stripe.config';
import { BillingInterval, ProrationBehavior, CreateSubscriptionData, UpdateSubscriptionData, FormattedSubscription, ListSubscriptionsOptions, FormattedPrice } from '../types';
/**
 * خدمة إدارة الاشتراكات في Stripe
 * تتيح إنشاء وإدارة الاشتراكات والأسعار
 */
declare class SubscriptionService {
    /**
     * إنشاء اشتراك جديد
     */
    createSubscription(data: CreateSubscriptionData): Promise<FormattedSubscription>;
    /**
     * الحصول على اشتراك بواسطة المعرف
     */
    getSubscription(subscriptionId: string): Promise<FormattedSubscription>;
    /**
     * تحديث اشتراك
     */
    updateSubscription(subscriptionId: string, data: UpdateSubscriptionData): Promise<FormattedSubscription>;
    /**
     * إلغاء اشتراك فوراً
     */
    cancelSubscription(subscriptionId: string): Promise<FormattedSubscription>;
    /**
     * إلغاء اشتراك في نهاية الفترة
     */
    cancelSubscriptionAtPeriodEnd(subscriptionId: string): Promise<FormattedSubscription>;
    /**
     * إعادة تفعيل اشتراك ملغي
     */
    reactivateSubscription(subscriptionId: string): Promise<FormattedSubscription>;
    /**
     * إيقاف اشتراك مؤقتاً
     */
    pauseSubscription(subscriptionId: string, resumesAt?: Date): Promise<FormattedSubscription>;
    /**
     * استئناف اشتراك متوقف
     */
    resumeSubscription(subscriptionId: string): Promise<FormattedSubscription>;
    /**
     * الحصول على قائمة الاشتراكات
     */
    listSubscriptions(options?: ListSubscriptionsOptions): Promise<{
        subscriptions: FormattedSubscription[];
        hasMore: boolean;
    }>;
    /**
     * الحصول على اشتراكات عميل معين
     */
    getSubscriptionsForCustomer(customerId: string, status?: SubscriptionStatus | 'all'): Promise<FormattedSubscription[]>;
    /**
     * الحصول على الاشتراك النشط للعميل
     */
    getActiveSubscription(customerId: string): Promise<FormattedSubscription | null>;
    /**
     * تغيير خطة الاشتراك (Upgrade/Downgrade)
     */
    changeSubscriptionPlan(subscriptionId: string, newPriceId: string, prorationBehavior?: ProrationBehavior): Promise<FormattedSubscription>;
    /**
     * تحديث كمية الاشتراك
     */
    updateSubscriptionQuantity(subscriptionId: string, quantity: number, prorationBehavior?: ProrationBehavior): Promise<FormattedSubscription>;
    /**
     * معاينة فاتورة الترقية/التخفيض
     */
    previewProration(subscriptionId: string, newPriceId: string): Promise<{
        immediateTotal: number;
        nextInvoiceTotal: number;
        prorationDate: Date;
        lineItems: Array<{
            description: string;
            amount: number;
            quantity: number;
        }>;
    }>;
    /**
     * الحصول على سعر بواسطة المعرف
     */
    getPrice(priceId: string): Promise<FormattedPrice>;
    /**
     * الحصول على قائمة الأسعار
     */
    listPrices(options?: {
        active?: boolean;
        productId?: string;
        type?: 'one_time' | 'recurring';
        limit?: number;
    }): Promise<FormattedPrice[]>;
    /**
     * الحصول على الأسعار النشطة للمنتجات
     */
    getActivePrices(): Promise<FormattedPrice[]>;
    /**
     * إنشاء سعر جديد
     */
    createPrice(data: {
        productId: string;
        unitAmount: number;
        currency: SupportedCurrency;
        recurring?: {
            interval: BillingInterval;
            intervalCount?: number;
            trialPeriodDays?: number;
        };
        nickname?: string;
        lookupKey?: string;
        metadata?: Record<string, string>;
    }): Promise<FormattedPrice>;
    /**
     * إحصائيات الاشتراكات
     */
    getSubscriptionStats(): Promise<{
        total: number;
        active: number;
        trialing: number;
        pastDue: number;
        canceled: number;
        byStatus: Record<SubscriptionStatus, number>;
        mrr: number;
    }>;
    /**
     * تنسيق بيانات الاشتراك
     */
    private formatSubscription;
    /**
     * تنسيق عنصر الاشتراك
     */
    private formatSubscriptionItem;
    /**
     * تنسيق السعر
     */
    private formatPrice;
}
export declare const subscriptionService: SubscriptionService;
export { SubscriptionService };
export default subscriptionService;
//# sourceMappingURL=subscription.service.d.ts.map