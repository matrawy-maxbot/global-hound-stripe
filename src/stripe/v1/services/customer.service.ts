import Stripe from 'stripe';
import { stripe } from '../stripe.client';
import { handleStripeError, withErrorHandling } from '../utils/error-handler';
import { generateIdempotencyKey } from '../utils/idempotency';
import {
  CreateCustomerData,
  UpdateCustomerData,
  FormattedCustomer,
  ListCustomersOptions,
  FormattedPaymentMethod,
} from '../types';

/**
 * خدمة إدارة العملاء في Stripe
 * تتيح إنشاء وتحديث وإدارة العملاء وطرق الدفع الخاصة بهم
 */
class CustomerService {
  /**
   * إنشاء عميل جديد
   */
  async createCustomer(data: CreateCustomerData): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
      if (!data.email) {
        throw new Error('Email is required to create a customer');
      }

      const params: Stripe.CustomerCreateParams = {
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

      const customer = await stripe.customers.create(params, {
        idempotencyKey: generateIdempotencyKey(),
      });

      console.log(`✅ Customer created: ${customer.id}`);
      return this.formatCustomer(customer);
    });
  }

  /**
   * الحصول على عميل بواسطة المعرف
   */
  async getCustomer(customerId: string): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const customer = await stripe.customers.retrieve(customerId);

      if (customer.deleted) {
        throw new Error('Customer has been deleted');
      }

      return this.formatCustomer(customer as Stripe.Customer);
    });
  }

  /**
   * البحث عن عميل بواسطة البريد الإلكتروني
   */
  async getCustomerByEmail(email: string): Promise<FormattedCustomer | null> {
    return withErrorHandling(async () => {
      if (!email) {
        throw new Error('Email is required');
      }

      const customers = await stripe.customers.list({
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
  async updateCustomer(
    customerId: string,
    data: UpdateCustomerData
  ): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const params: Stripe.CustomerUpdateParams = {};

      if (data.email !== undefined) params.email = data.email;
      if (data.name !== undefined) params.name = data.name;
      if (data.phone !== undefined) params.phone = data.phone;
      if (data.description !== undefined) params.description = data.description;
      if (data.metadata !== undefined) params.metadata = data.metadata;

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

      const customer = await stripe.customers.update(customerId, params);

      console.log(`✅ Customer updated: ${customer.id}`);
      return this.formatCustomer(customer);
    });
  }

  /**
   * حذف عميل
   */
  async deleteCustomer(customerId: string): Promise<{ id: string; deleted: boolean }> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const deleted = await stripe.customers.del(customerId);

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
  async listCustomers(
    options: ListCustomersOptions = {}
  ): Promise<{
    customers: FormattedCustomer[];
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      const params: Stripe.CustomerListParams = {
        limit: options.limit || 20,
      };

      if (options.startingAfter) params.starting_after = options.startingAfter;
      if (options.endingBefore) params.ending_before = options.endingBefore;
      if (options.email) params.email = options.email;
      if (options.created) params.created = options.created;

      const customers = await stripe.customers.list(params);

      return {
        customers: customers.data.map((c) => this.formatCustomer(c)),
        hasMore: customers.has_more,
      };
    });
  }

  /**
   * البحث في العملاء
   */
  async searchCustomers(query: string): Promise<FormattedCustomer[]> {
    return withErrorHandling(async () => {
      if (!query) {
        throw new Error('Search query is required');
      }

      const result = await stripe.customers.search({
        query: query,
        limit: 100,
      });

      return result.data.map((c) => this.formatCustomer(c));
    });
  }

  /**
   * إضافة طريقة دفع للعميل
   */
  async attachPaymentMethod(
    customerId: string,
    paymentMethodId: string,
    setAsDefault: boolean = false
  ): Promise<FormattedPaymentMethod> {
    return withErrorHandling(async () => {
      if (!customerId || !paymentMethodId) {
        throw new Error('Customer ID and Payment Method ID are required');
      }

      const paymentMethod = await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      if (setAsDefault) {
        await stripe.customers.update(customerId, {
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
  async detachPaymentMethod(paymentMethodId: string): Promise<FormattedPaymentMethod> {
    return withErrorHandling(async () => {
      if (!paymentMethodId) {
        throw new Error('Payment Method ID is required');
      }

      const paymentMethod = await stripe.paymentMethods.detach(paymentMethodId);

      console.log(`✅ Payment method detached: ${paymentMethodId}`);
      return this.formatPaymentMethod(paymentMethod);
    });
  }

  /**
   * الحصول على طرق الدفع الخاصة بالعميل
   */
  async listPaymentMethods(
    customerId: string,
    type: Stripe.PaymentMethodListParams.Type = 'card'
  ): Promise<FormattedPaymentMethod[]> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: type,
      });

      return paymentMethods.data.map((pm) => this.formatPaymentMethod(pm));
    });
  }

  /**
   * تعيين طريقة الدفع الافتراضية
   */
  async setDefaultPaymentMethod(
    customerId: string,
    paymentMethodId: string
  ): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
      if (!customerId || !paymentMethodId) {
        throw new Error('Customer ID and Payment Method ID are required');
      }

      const customer = await stripe.customers.update(customerId, {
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
  async getCustomerBalance(customerId: string): Promise<{
    balance: number;
    currency: string;
  }> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const customer = await stripe.customers.retrieve(customerId);

      if ((customer as Stripe.DeletedCustomer).deleted) {
        throw new Error('Customer has been deleted');
      }

      const customerData = customer as Stripe.Customer;
      return {
        balance: customerData.balance,
        currency: customerData.currency || 'usd',
      };
    });
  }

  /**
   * تحديث رصيد العميل
   */
  async updateCustomerBalance(
    customerId: string,
    amount: number,
    description?: string
  ): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      // إنشاء transaction لتعديل الرصيد
      await stripe.customers.createBalanceTransaction(customerId, {
        amount: amount, // موجب يضيف رصيد، سالب يخصم
        currency: 'usd',
        description: description,
      });

      const customer = await stripe.customers.retrieve(customerId);
      console.log(`✅ Customer balance updated: ${customerId}`);
      return this.formatCustomer(customer as Stripe.Customer);
    });
  }

  /**
   * الحصول على معاملات رصيد العميل
   */
  async listBalanceTransactions(
    customerId: string,
    limit: number = 20
  ): Promise<{
    transactions: Array<{
      id: string;
      amount: number;
      currency: string;
      description: string | null;
      created: Date;
      type: string;
    }>;
    hasMore: boolean;
  }> {
    return withErrorHandling(async () => {
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      const transactions = await stripe.customers.listBalanceTransactions(customerId, {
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
  async customerExists(customerId: string): Promise<boolean> {
    try {
      const customer = await stripe.customers.retrieve(customerId);
      return !(customer as Stripe.DeletedCustomer).deleted;
    } catch {
      return false;
    }
  }

  /**
   * إنشاء أو الحصول على عميل بالبريد الإلكتروني
   */
  async getOrCreateCustomer(data: CreateCustomerData): Promise<FormattedCustomer> {
    return withErrorHandling(async () => {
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
  private formatCustomer(customer: Stripe.Customer): FormattedCustomer {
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
      metadata: (customer.metadata as Record<string, string>) || {},
      defaultPaymentMethod:
        typeof defaultPaymentMethod === 'string'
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
  private formatPaymentMethod(paymentMethod: Stripe.PaymentMethod): FormattedPaymentMethod {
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

// تصدير instance واحد (Singleton)
export const customerService = new CustomerService();

// تصدير الـ class للاختبارات
export { CustomerService };

export default customerService;
