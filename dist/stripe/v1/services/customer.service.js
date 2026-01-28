"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerService = exports.customerService = void 0;
const stripe_client_1 = require("../stripe.client");
const error_handler_1 = require("../utils/error-handler");
const idempotency_1 = require("../utils/idempotency");
/**
 * خدمة إدارة العملاء في Stripe
 * تتيح إنشاء وتحديث وإدارة العملاء وطرق الدفع الخاصة بهم
 */
class CustomerService {
    /**
     * إنشاء عميل جديد
     */
    async createCustomer(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!data.email) {
                throw new Error('Email is required to create a customer');
            }
            const params = {
                email: data.email,
                name: data.name,
                phone: data.phone,
                description: data.description,
                metadata: data.metadata,
            };
            if (data.address) {
                params.address = {
                    line1: data.address.line1,
                    line2: data.address.line2,
                    city: data.address.city,
                    state: data.address.state,
                    postal_code: data.address.postalCode,
                    country: data.address.country,
                };
            }
            if (data.paymentMethodId) {
                params.payment_method = data.paymentMethodId;
                params.invoice_settings = {
                    default_payment_method: data.paymentMethodId,
                };
            }
            if (data.invoiceSettings) {
                params.invoice_settings = {
                    ...params.invoice_settings,
                    default_payment_method: data.invoiceSettings.defaultPaymentMethod,
                    footer: data.invoiceSettings.footer,
                };
            }
            const customer = await stripe_client_1.stripe.customers.create(params, {
                idempotencyKey: (0, idempotency_1.generateIdempotencyKey)(),
            });
            console.log(`✅ Customer created: ${customer.id}`);
            return this.formatCustomer(customer);
        });
    }
    /**
     * الحصول على عميل بواسطة المعرف
     */
    async getCustomer(customerId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const customer = await stripe_client_1.stripe.customers.retrieve(customerId);
            if (customer.deleted) {
                throw new Error('Customer has been deleted');
            }
            return this.formatCustomer(customer);
        });
    }
    /**
     * البحث عن عميل بواسطة البريد الإلكتروني
     */
    async getCustomerByEmail(email) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!email) {
                throw new Error('Email is required');
            }
            const customers = await stripe_client_1.stripe.customers.list({
                email: email,
                limit: 1,
            });
            if (customers.data.length === 0) {
                return null;
            }
            return this.formatCustomer(customers.data[0]);
        });
    }
    /**
     * تحديث بيانات العميل
     */
    async updateCustomer(customerId, data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const params = {};
            if (data.email !== undefined)
                params.email = data.email;
            if (data.name !== undefined)
                params.name = data.name;
            if (data.phone !== undefined)
                params.phone = data.phone;
            if (data.description !== undefined)
                params.description = data.description;
            if (data.metadata !== undefined)
                params.metadata = data.metadata;
            if (data.address) {
                params.address = {
                    line1: data.address.line1,
                    line2: data.address.line2,
                    city: data.address.city,
                    state: data.address.state,
                    postal_code: data.address.postalCode,
                    country: data.address.country,
                };
            }
            if (data.invoiceSettings) {
                params.invoice_settings = {
                    default_payment_method: data.invoiceSettings.defaultPaymentMethod,
                    footer: data.invoiceSettings.footer,
                };
            }
            const customer = await stripe_client_1.stripe.customers.update(customerId, params);
            console.log(`✅ Customer updated: ${customer.id}`);
            return this.formatCustomer(customer);
        });
    }
    /**
     * حذف عميل
     */
    async deleteCustomer(customerId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const deleted = await stripe_client_1.stripe.customers.del(customerId);
            console.log(`✅ Customer deleted: ${customerId}`);
            return {
                id: deleted.id,
                deleted: deleted.deleted,
            };
        });
    }
    /**
     * الحصول على قائمة العملاء
     */
    async listCustomers(options = {}) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            const params = {
                limit: options.limit || 20,
            };
            if (options.startingAfter)
                params.starting_after = options.startingAfter;
            if (options.endingBefore)
                params.ending_before = options.endingBefore;
            if (options.email)
                params.email = options.email;
            if (options.created)
                params.created = options.created;
            const customers = await stripe_client_1.stripe.customers.list(params);
            return {
                customers: customers.data.map((c) => this.formatCustomer(c)),
                hasMore: customers.has_more,
            };
        });
    }
    /**
     * البحث في العملاء
     */
    async searchCustomers(query) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!query) {
                throw new Error('Search query is required');
            }
            const result = await stripe_client_1.stripe.customers.search({
                query: query,
                limit: 100,
            });
            return result.data.map((c) => this.formatCustomer(c));
        });
    }
    /**
     * إضافة طريقة دفع للعميل
     */
    async attachPaymentMethod(customerId, paymentMethodId, setAsDefault = false) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId || !paymentMethodId) {
                throw new Error('Customer ID and Payment Method ID are required');
            }
            const paymentMethod = await stripe_client_1.stripe.paymentMethods.attach(paymentMethodId, {
                customer: customerId,
            });
            if (setAsDefault) {
                await stripe_client_1.stripe.customers.update(customerId, {
                    invoice_settings: {
                        default_payment_method: paymentMethodId,
                    },
                });
            }
            console.log(`✅ Payment method attached: ${paymentMethodId} to customer: ${customerId}`);
            return this.formatPaymentMethod(paymentMethod);
        });
    }
    /**
     * إزالة طريقة دفع من العميل
     */
    async detachPaymentMethod(paymentMethodId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!paymentMethodId) {
                throw new Error('Payment Method ID is required');
            }
            const paymentMethod = await stripe_client_1.stripe.paymentMethods.detach(paymentMethodId);
            console.log(`✅ Payment method detached: ${paymentMethodId}`);
            return this.formatPaymentMethod(paymentMethod);
        });
    }
    /**
     * الحصول على طرق الدفع الخاصة بالعميل
     */
    async listPaymentMethods(customerId, type = 'card') {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const paymentMethods = await stripe_client_1.stripe.paymentMethods.list({
                customer: customerId,
                type: type,
            });
            return paymentMethods.data.map((pm) => this.formatPaymentMethod(pm));
        });
    }
    /**
     * تعيين طريقة الدفع الافتراضية
     */
    async setDefaultPaymentMethod(customerId, paymentMethodId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId || !paymentMethodId) {
                throw new Error('Customer ID and Payment Method ID are required');
            }
            const customer = await stripe_client_1.stripe.customers.update(customerId, {
                invoice_settings: {
                    default_payment_method: paymentMethodId,
                },
            });
            console.log(`✅ Default payment method set: ${paymentMethodId} for customer: ${customerId}`);
            return this.formatCustomer(customer);
        });
    }
    /**
     * الحصول على رصيد العميل
     */
    async getCustomerBalance(customerId) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const customer = await stripe_client_1.stripe.customers.retrieve(customerId);
            if (customer.deleted) {
                throw new Error('Customer has been deleted');
            }
            const customerData = customer;
            return {
                balance: customerData.balance,
                currency: customerData.currency || 'usd',
            };
        });
    }
    /**
     * تحديث رصيد العميل
     */
    async updateCustomerBalance(customerId, amount, description) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            // إنشاء transaction لتعديل الرصيد
            await stripe_client_1.stripe.customers.createBalanceTransaction(customerId, {
                amount: amount, // موجب يضيف رصيد، سالب يخصم
                currency: 'usd',
                description: description,
            });
            const customer = await stripe_client_1.stripe.customers.retrieve(customerId);
            console.log(`✅ Customer balance updated: ${customerId}`);
            return this.formatCustomer(customer);
        });
    }
    /**
     * الحصول على معاملات رصيد العميل
     */
    async listBalanceTransactions(customerId, limit = 20) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            if (!customerId) {
                throw new Error('Customer ID is required');
            }
            const transactions = await stripe_client_1.stripe.customers.listBalanceTransactions(customerId, {
                limit,
            });
            return {
                transactions: transactions.data.map((t) => ({
                    id: t.id,
                    amount: t.amount,
                    currency: t.currency,
                    description: t.description,
                    created: new Date(t.created * 1000),
                    type: t.type,
                })),
                hasMore: transactions.has_more,
            };
        });
    }
    /**
     * التحقق من وجود عميل
     */
    async customerExists(customerId) {
        try {
            const customer = await stripe_client_1.stripe.customers.retrieve(customerId);
            return !customer.deleted;
        }
        catch {
            return false;
        }
    }
    /**
     * إنشاء أو الحصول على عميل بالبريد الإلكتروني
     */
    async getOrCreateCustomer(data) {
        return (0, error_handler_1.withErrorHandling)(async () => {
            // البحث عن عميل موجود
            const existingCustomer = await this.getCustomerByEmail(data.email);
            if (existingCustomer) {
                console.log(`📋 Found existing customer: ${existingCustomer.id}`);
                return existingCustomer;
            }
            // إنشاء عميل جديد
            console.log(`🆕 Creating new customer for: ${data.email}`);
            return this.createCustomer(data);
        });
    }
    /**
     * تنسيق بيانات العميل
     */
    formatCustomer(customer) {
        const defaultPaymentMethod = customer.invoice_settings?.default_payment_method;
        return {
            id: customer.id,
            email: customer.email,
            name: customer.name || null,
            phone: customer.phone || null,
            description: customer.description || null,
            address: customer.address
                ? {
                    line1: customer.address.line1,
                    line2: customer.address.line2,
                    city: customer.address.city,
                    state: customer.address.state,
                    postalCode: customer.address.postal_code,
                    country: customer.address.country,
                }
                : null,
            metadata: customer.metadata || {},
            defaultPaymentMethod: typeof defaultPaymentMethod === 'string'
                ? defaultPaymentMethod
                : defaultPaymentMethod?.id || null,
            balance: customer.balance,
            currency: customer.currency || null,
            created: new Date(customer.created * 1000),
            livemode: customer.livemode,
            delinquent: customer.delinquent || false,
        };
    }
    /**
     * تنسيق طريقة الدفع
     */
    formatPaymentMethod(paymentMethod) {
        return {
            id: paymentMethod.id,
            type: paymentMethod.type,
            card: paymentMethod.card
                ? {
                    brand: paymentMethod.card.brand,
                    last4: paymentMethod.card.last4,
                    expMonth: paymentMethod.card.exp_month,
                    expYear: paymentMethod.card.exp_year,
                    funding: paymentMethod.card.funding,
                }
                : undefined,
            billingDetails: {
                name: paymentMethod.billing_details.name,
                email: paymentMethod.billing_details.email,
                phone: paymentMethod.billing_details.phone,
                address: paymentMethod.billing_details.address
                    ? {
                        line1: paymentMethod.billing_details.address.line1,
                        line2: paymentMethod.billing_details.address.line2,
                        city: paymentMethod.billing_details.address.city,
                        state: paymentMethod.billing_details.address.state,
                        postalCode: paymentMethod.billing_details.address.postal_code,
                        country: paymentMethod.billing_details.address.country,
                    }
                    : null,
            },
            created: new Date(paymentMethod.created * 1000),
        };
    }
}
exports.CustomerService = CustomerService;
// تصدير instance واحد (Singleton)
exports.customerService = new CustomerService();
exports.default = exports.customerService;
//# sourceMappingURL=customer.service.js.map