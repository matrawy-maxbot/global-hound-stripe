import Stripe from 'stripe';

// Mock data
const mockCustomerData: Partial<Stripe.Customer> = {
  id: 'cus_test123',
  object: 'customer',
  email: 'test@example.com',
  name: 'Test User',
  phone: '+1234567890',
  description: 'Test customer',
  address: {
    line1: '123 Test St',
    line2: 'Apt 4',
    city: 'Test City',
    state: 'TS',
    postal_code: '12345',
    country: 'US',
  },
  metadata: { user_id: '123' },
  balance: 0,
  currency: 'usd',
  created: Math.floor(Date.now() / 1000),
  livemode: false,
  delinquent: false,
  invoice_settings: {
    default_payment_method: 'pm_test123',
    footer: null,
    rendering_options: null,
    custom_fields: null,
  },
};

const mockPaymentMethodData: Partial<Stripe.PaymentMethod> = {
  id: 'pm_test123',
  object: 'payment_method',
  type: 'card',
  card: {
    brand: 'visa',
    last4: '4242',
    exp_month: 12,
    exp_year: 2025,
    funding: 'credit',
    country: 'US',
    checks: null,
    fingerprint: 'abc123',
    generated_from: null,
    networks: null,
    three_d_secure_usage: null,
    wallet: null,
    display_brand: 'visa',
  },
  billing_details: {
    name: 'Test User',
    email: 'test@example.com',
    phone: '+1234567890',
    address: {
      line1: '123 Test St',
      line2: null,
      city: 'Test City',
      state: 'TS',
      postal_code: '12345',
      country: 'US',
    },
  },
  created: Math.floor(Date.now() / 1000),
};

// Mock stripe client module
const mockCustomers = {
  create: jest.fn(),
  retrieve: jest.fn(),
  update: jest.fn(),
  del: jest.fn(),
  list: jest.fn(),
  search: jest.fn(),
  createBalanceTransaction: jest.fn(),
  listBalanceTransactions: jest.fn(),
};

const mockPaymentMethods = {
  attach: jest.fn(),
  detach: jest.fn(),
  list: jest.fn(),
};

jest.mock('../stripe.client', () => ({
  stripe: {
    customers: mockCustomers,
    paymentMethods: mockPaymentMethods,
  },
  StripeClient: {
    getInstance: jest.fn(),
    reset: jest.fn(),
  },
}));

// Import after mock
import { CustomerService } from '../services/customer.service';

describe('CustomerService', () => {
  let service: CustomerService;
  const mockCustomer = mockCustomerData;
  const mockPaymentMethod = mockPaymentMethodData;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mock implementations
    mockCustomers.create.mockResolvedValue(mockCustomer);
    mockCustomers.retrieve.mockResolvedValue(mockCustomer);
    mockCustomers.update.mockResolvedValue(mockCustomer);
    mockCustomers.del.mockResolvedValue({ id: 'cus_test123', deleted: true });
    mockCustomers.list.mockResolvedValue({ data: [mockCustomer], has_more: false });
    mockCustomers.search.mockResolvedValue({ data: [mockCustomer] });
    mockCustomers.createBalanceTransaction.mockResolvedValue({ id: 'cbt_test' });
    mockCustomers.listBalanceTransactions.mockResolvedValue({ 
      data: [{ id: 'cbt_test', amount: 100, currency: 'usd', description: 'Test', created: Date.now() / 1000, type: 'adjustment' }],
      has_more: false 
    });

    mockPaymentMethods.attach.mockResolvedValue(mockPaymentMethod);
    mockPaymentMethods.detach.mockResolvedValue(mockPaymentMethod);
    mockPaymentMethods.list.mockResolvedValue({ data: [mockPaymentMethod] });

    service = new CustomerService();
  });

  describe('createCustomer', () => {
    it('should create a customer with valid data', async () => {
      const result = await service.createCustomer({
        email: 'test@example.com',
        name: 'Test User',
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('cus_test123');
      expect(result.email).toBe('test@example.com');
      expect(mockCustomers.create).toHaveBeenCalledTimes(1);
    });

    it('should throw error when email is missing', async () => {
      await expect(
        service.createCustomer({ email: '' })
      ).rejects.toThrow('Email is required');
    });

    it('should create customer with address', async () => {
      await service.createCustomer({
        email: 'test@example.com',
        address: {
          line1: '123 Test St',
          city: 'Test City',
          country: 'US',
        },
      });

      expect(mockCustomers.create).toHaveBeenCalledWith(
        expect.objectContaining({
          address: expect.objectContaining({
            line1: '123 Test St',
          }),
        }),
        expect.any(Object)
      );
    });

    it('should set default payment method when provided', async () => {
      await service.createCustomer({
        email: 'test@example.com',
        paymentMethodId: 'pm_test123',
      });

      expect(mockCustomers.create).toHaveBeenCalledWith(
        expect.objectContaining({
          payment_method: 'pm_test123',
          invoice_settings: expect.objectContaining({
            default_payment_method: 'pm_test123',
          }),
        }),
        expect.any(Object)
      );
    });
  });

  describe('getCustomer', () => {
    it('should retrieve a customer by ID', async () => {
      const result = await service.getCustomer('cus_test123');

      expect(result).toBeDefined();
      expect(result.id).toBe('cus_test123');
      expect(mockCustomers.retrieve).toHaveBeenCalledWith('cus_test123');
    });

    it('should throw error for empty ID', async () => {
      await expect(service.getCustomer('')).rejects.toThrow(
        'Customer ID is required'
      );
    });

    it('should throw error for deleted customer', async () => {
      mockCustomers.retrieve.mockResolvedValueOnce({
        id: 'cus_test123',
        deleted: true,
      } as Stripe.DeletedCustomer);

      await expect(service.getCustomer('cus_test123')).rejects.toThrow(
        'Customer has been deleted'
      );
    });
  });

  describe('getCustomerByEmail', () => {
    it('should find customer by email', async () => {
      const result = await service.getCustomerByEmail('test@example.com');

      expect(result).toBeDefined();
      expect(result?.email).toBe('test@example.com');
    });

    it('should return null when customer not found', async () => {
      mockCustomers.list.mockResolvedValueOnce({ 
        data: [], 
        has_more: false,
        object: 'list',
        url: '/v1/customers',
      });

      const result = await service.getCustomerByEmail('notfound@example.com');

      expect(result).toBeNull();
    });

    it('should throw error for empty email', async () => {
      await expect(service.getCustomerByEmail('')).rejects.toThrow(
        'Email is required'
      );
    });
  });

  describe('updateCustomer', () => {
    it('should update customer data', async () => {
      const result = await service.updateCustomer('cus_test123', {
        name: 'Updated Name',
      });

      expect(result).toBeDefined();
      expect(mockCustomers.update).toHaveBeenCalledTimes(1);
    });

    it('should throw error for empty ID', async () => {
      await expect(
        service.updateCustomer('', { name: 'Test' })
      ).rejects.toThrow('Customer ID is required');
    });
  });

  describe('deleteCustomer', () => {
    it('should delete a customer', async () => {
      const result = await service.deleteCustomer('cus_test123');

      expect(result).toBeDefined();
      expect(result.deleted).toBe(true);
      expect(mockCustomers.del).toHaveBeenCalledWith('cus_test123');
    });

    it('should throw error for empty ID', async () => {
      await expect(service.deleteCustomer('')).rejects.toThrow(
        'Customer ID is required'
      );
    });
  });

  describe('listCustomers', () => {
    it('should list customers with default options', async () => {
      const result = await service.listCustomers();

      expect(result).toBeDefined();
      expect(result.customers).toHaveLength(1);
      expect(result.hasMore).toBe(false);
    });

    it('should list customers with filters', async () => {
      await service.listCustomers({
        email: 'test@example.com',
        limit: 10,
      });

      expect(mockCustomers.list).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          limit: 10,
        })
      );
    });
  });

  describe('attachPaymentMethod', () => {
    it('should attach payment method to customer', async () => {
      const result = await service.attachPaymentMethod(
        'cus_test123',
        'pm_test123'
      );

      expect(result).toBeDefined();
      expect(result.id).toBe('pm_test123');
      expect(mockPaymentMethods.attach).toHaveBeenCalledWith(
        'pm_test123',
        { customer: 'cus_test123' }
      );
    });

    it('should set as default when requested', async () => {
      await service.attachPaymentMethod('cus_test123', 'pm_test123', true);

      expect(mockCustomers.update).toHaveBeenCalledWith(
        'cus_test123',
        expect.objectContaining({
          invoice_settings: {
            default_payment_method: 'pm_test123',
          },
        })
      );
    });

    it('should throw error for missing IDs', async () => {
      await expect(
        service.attachPaymentMethod('', 'pm_test123')
      ).rejects.toThrow('Customer ID and Payment Method ID are required');
    });
  });

  describe('detachPaymentMethod', () => {
    it('should detach payment method', async () => {
      const result = await service.detachPaymentMethod('pm_test123');

      expect(result).toBeDefined();
      expect(mockPaymentMethods.detach).toHaveBeenCalledWith('pm_test123');
    });

    it('should throw error for empty ID', async () => {
      await expect(service.detachPaymentMethod('')).rejects.toThrow(
        'Payment Method ID is required'
      );
    });
  });

  describe('listPaymentMethods', () => {
    it('should list payment methods for customer', async () => {
      const result = await service.listPaymentMethods('cus_test123');

      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(mockPaymentMethods.list).toHaveBeenCalledWith({
        customer: 'cus_test123',
        type: 'card',
      });
    });

    it('should throw error for empty customer ID', async () => {
      await expect(service.listPaymentMethods('')).rejects.toThrow(
        'Customer ID is required'
      );
    });
  });

  describe('getOrCreateCustomer', () => {
    it('should return existing customer', async () => {
      const result = await service.getOrCreateCustomer({
        email: 'test@example.com',
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('cus_test123');
    });

    it('should create new customer when not found', async () => {
      mockCustomers.list.mockResolvedValueOnce({ 
        data: [], 
        has_more: false,
        object: 'list',
        url: '/v1/customers',
      });

      const result = await service.getOrCreateCustomer({
        email: 'new@example.com',
      });

      expect(result).toBeDefined();
      expect(mockCustomers.create).toHaveBeenCalled();
    });
  });

  describe('customerExists', () => {
    it('should return true for existing customer', async () => {
      const result = await service.customerExists('cus_test123');
      expect(result).toBe(true);
    });

    it('should return false for deleted customer', async () => {
      mockCustomers.retrieve.mockResolvedValueOnce({
        id: 'cus_test123',
        deleted: true,
      } as Stripe.DeletedCustomer);

      const result = await service.customerExists('cus_test123');
      expect(result).toBe(false);
    });

    it('should return false on error', async () => {
      mockCustomers.retrieve.mockRejectedValueOnce(new Error('Not found'));

      const result = await service.customerExists('cus_invalid');
      expect(result).toBe(false);
    });
  });
});
