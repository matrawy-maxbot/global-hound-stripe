/**
 * واجهة إنشاء عميل جديد
 */
export interface CreateCustomerData {
    email: string;
    name?: string;
    phone?: string;
    description?: string;
    address?: {
        line1?: string;
        line2?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
    };
    metadata?: Record<string, string>;
    paymentMethodId?: string;
    invoiceSettings?: {
        defaultPaymentMethod?: string;
        footer?: string;
    };
}
/**
 * واجهة تحديث بيانات العميل
 */
export interface UpdateCustomerData {
    email?: string;
    name?: string;
    phone?: string;
    description?: string;
    address?: {
        line1?: string;
        line2?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
    };
    metadata?: Record<string, string>;
    invoiceSettings?: {
        defaultPaymentMethod?: string;
        footer?: string;
    };
}
/**
 * واجهة العميل المُنسق
 */
export interface FormattedCustomer {
    id: string;
    email: string | null;
    name: string | null;
    phone: string | null;
    description: string | null;
    address: {
        line1: string | null;
        line2: string | null;
        city: string | null;
        state: string | null;
        postalCode: string | null;
        country: string | null;
    } | null;
    metadata: Record<string, string>;
    defaultPaymentMethod: string | null;
    balance: number;
    currency: string | null;
    created: Date;
    livemode: boolean;
    delinquent: boolean;
}
/**
 * خيارات قائمة العملاء
 */
export interface ListCustomersOptions {
    limit?: number;
    startingAfter?: string;
    endingBefore?: string;
    email?: string;
    created?: {
        gt?: number;
        gte?: number;
        lt?: number;
        lte?: number;
    };
}
/**
 * واجهة طريقة الدفع المُنسقة
 */
export interface FormattedPaymentMethod {
    id: string;
    type: string;
    card?: {
        brand: string;
        last4: string;
        expMonth: number;
        expYear: number;
        funding: string;
    };
    billingDetails: {
        name: string | null;
        email: string | null;
        phone: string | null;
        address: {
            line1: string | null;
            line2: string | null;
            city: string | null;
            state: string | null;
            postalCode: string | null;
            country: string | null;
        } | null;
    };
    created: Date;
}
//# sourceMappingURL=customer.d.ts.map