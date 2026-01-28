import Stripe from 'stripe';
import { CreateCustomerData, UpdateCustomerData, FormattedCustomer, ListCustomersOptions, FormattedPaymentMethod } from '../types';
/**
 * خدمة إدارة العملاء في Stripe
 * تتيح إنشاء وتحديث وإدارة العملاء وطرق الدفع الخاصة بهم
 */
declare class CustomerService {
    /**
     * إنشاء عميل جديد
     */
    createCustomer(data: CreateCustomerData): Promise<FormattedCustomer>;
    /**
     * الحصول على عميل بواسطة المعرف
     */
    getCustomer(customerId: string): Promise<FormattedCustomer>;
    /**
     * البحث عن عميل بواسطة البريد الإلكتروني
     */
    getCustomerByEmail(email: string): Promise<FormattedCustomer | null>;
    /**
     * تحديث بيانات العميل
     */
    updateCustomer(customerId: string, data: UpdateCustomerData): Promise<FormattedCustomer>;
    /**
     * حذف عميل
     */
    deleteCustomer(customerId: string): Promise<{
        id: string;
        deleted: boolean;
    }>;
    /**
     * الحصول على قائمة العملاء
     */
    listCustomers(options?: ListCustomersOptions): Promise<{
        customers: FormattedCustomer[];
        hasMore: boolean;
    }>;
    /**
     * البحث في العملاء
     */
    searchCustomers(query: string): Promise<FormattedCustomer[]>;
    /**
     * إضافة طريقة دفع للعميل
     */
    attachPaymentMethod(customerId: string, paymentMethodId: string, setAsDefault?: boolean): Promise<FormattedPaymentMethod>;
    /**
     * إزالة طريقة دفع من العميل
     */
    detachPaymentMethod(paymentMethodId: string): Promise<FormattedPaymentMethod>;
    /**
     * الحصول على طرق الدفع الخاصة بالعميل
     */
    listPaymentMethods(customerId: string, type?: Stripe.PaymentMethodListParams.Type): Promise<FormattedPaymentMethod[]>;
    /**
     * تعيين طريقة الدفع الافتراضية
     */
    setDefaultPaymentMethod(customerId: string, paymentMethodId: string): Promise<FormattedCustomer>;
    /**
     * الحصول على رصيد العميل
     */
    getCustomerBalance(customerId: string): Promise<{
        balance: number;
        currency: string;
    }>;
    /**
     * تحديث رصيد العميل
     */
    updateCustomerBalance(customerId: string, amount: number, description?: string): Promise<FormattedCustomer>;
    /**
     * الحصول على معاملات رصيد العميل
     */
    listBalanceTransactions(customerId: string, limit?: number): Promise<{
        transactions: Array<{
            id: string;
            amount: number;
            currency: string;
            description: string | null;
            created: Date;
            type: string;
        }>;
        hasMore: boolean;
    }>;
    /**
     * التحقق من وجود عميل
     */
    customerExists(customerId: string): Promise<boolean>;
    /**
     * إنشاء أو الحصول على عميل بالبريد الإلكتروني
     */
    getOrCreateCustomer(data: CreateCustomerData): Promise<FormattedCustomer>;
    /**
     * تنسيق بيانات العميل
     */
    private formatCustomer;
    /**
     * تنسيق طريقة الدفع
     */
    private formatPaymentMethod;
}
export declare const customerService: CustomerService;
export { CustomerService };
export default customerService;
//# sourceMappingURL=customer.service.d.ts.map