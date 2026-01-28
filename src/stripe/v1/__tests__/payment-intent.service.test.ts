import Stripe from 'stripe';
import { PaymentIntentStatus, CaptureMethod } from '../types';

// Mock stripe client module
const mockPaymentIntents = {
  create: jest.fn(),
  retrieve: jest.fn(),
  update: jest.fn(),
  confirm: jest.fn(),
  capture: jest.fn(),
  cancel: jest.fn(),
  list: jest.fn(),
  search: jest.fn(),
};

jest.mock('../stripe.client', () => ({
  stripe: {
    paymentIntents: mockPaymentIntents,
  },
  StripeClient: {
    getInstance: jest.fn(),
    reset: jest.fn(),
  },
}));

// Import after mock
import { PaymentIntentService } from '../services/payment-intent.service';

describe('PaymentIntentService', () => {
  let service: PaymentIntentService;

  const mockPaymentIntent: Partial<Stripe.PaymentIntent> = {
    id: 'pi_test123',
    object: 'payment_intent',
    amount: 1000,
    amount_received: 1000,
    currency: 'usd',
    status: 'requires_payment_method',
    client_secret: 'pi_test123_secret_abc',
    customer: 'cus_test123',
    payment_method: 'pm_test123',
    description: 'Test payment',
    metadata: { order_id: '12345' },
    receipt_email: 'test@example.com',
    capture_method: 'automatic',
    confirmation_method: 'automatic',
    created: Math.floor(Date.now() / 1000),
    canceled_at: null,
    cancellation_reason: null,
    latest_charge: 'ch_test123',
    livemode: false,
    setup_future_usage: null,
    statement_descriptor: null,
    statement_descriptor_suffix: null,
  };

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup default mock implementations
    mockPaymentIntents.create.mockResolvedValue(mockPaymentIntent);
    mockPaymentIntents.retrieve.mockResolvedValue(mockPaymentIntent);
    mockPaymentIntents.update.mockResolvedValue(mockPaymentIntent);
    mockPaymentIntents.confirm.mockResolvedValue({ ...mockPaymentIntent, status: 'succeeded' });
    mockPaymentIntents.capture.mockResolvedValue({ ...mockPaymentIntent, status: 'succeeded' });
    mockPaymentIntents.cancel.mockResolvedValue({ ...mockPaymentIntent, status: 'canceled' });
    mockPaymentIntents.list.mockResolvedValue({ data: [mockPaymentIntent], has_more: false });
    mockPaymentIntents.search.mockResolvedValue({ data: [mockPaymentIntent] });

    service = new PaymentIntentService();
  });

  describe('createPaymentIntent', () => {
    it('should create a payment intent with valid data', async () => {
      const result = await service.createPaymentIntent({
        amount: 10,
        currency: 'usd',
        customerId: 'cus_test123',
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('pi_test123');
      expect(result.amount).toBe(1000);
      expect(mockPaymentIntents.create).toHaveBeenCalledTimes(1);
    });

    it('should throw error for invalid amount', async () => {
      await expect(
        service.createPaymentIntent({
          amount: -10,
          currency: 'usd',
        })
      ).rejects.toThrow();
    });

    it('should throw error for zero amount', async () => {
      await expect(
        service.createPaymentIntent({
          amount: 0,
          currency: 'usd',
        })
      ).rejects.toThrow();
    });

    it('should include metadata when provided', async () => {
      await service.createPaymentIntent({
        amount: 10,
        currency: 'usd',
        metadata: { order_id: '123' },
      });

      expect(mockPaymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          metadata: { order_id: '123' },
        }),
        expect.any(Object)
      );
    });
  });

  describe('getPaymentIntent', () => {
    it('should retrieve a payment intent by ID', async () => {
      const result = await service.getPaymentIntent('pi_test123');

      expect(result).toBeDefined();
      expect(result.id).toBe('pi_test123');
      expect(mockPaymentIntents.retrieve).toHaveBeenCalledWith('pi_test123');
    });

    it('should throw error for empty ID', async () => {
      await expect(service.getPaymentIntent('')).rejects.toThrow(
        'Payment Intent ID is required'
      );
    });
  });

  describe('updatePaymentIntent', () => {
    it('should update a payment intent', async () => {
      const result = await service.updatePaymentIntent('pi_test123', {
        description: 'Updated description',
      });

      expect(result).toBeDefined();
      expect(mockPaymentIntents.update).toHaveBeenCalledTimes(1);
    });

    it('should throw error for empty ID', async () => {
      await expect(
        service.updatePaymentIntent('', { description: 'test' })
      ).rejects.toThrow('Payment Intent ID is required');
    });
  });

  describe('confirmPaymentIntent', () => {
    it('should confirm a payment intent', async () => {
      const result = await service.confirmPaymentIntent('pi_test123');

      expect(result).toBeDefined();
      expect(result.status).toBe(PaymentIntentStatus.SUCCEEDED);
      expect(mockPaymentIntents.confirm).toHaveBeenCalledTimes(1);
    });

    it('should confirm with payment method', async () => {
      await service.confirmPaymentIntent('pi_test123', {
        paymentMethodId: 'pm_new123',
      });

      expect(mockPaymentIntents.confirm).toHaveBeenCalledWith(
        'pi_test123',
        expect.objectContaining({
          payment_method: 'pm_new123',
        }),
        expect.any(Object)
      );
    });
  });

  describe('capturePaymentIntent', () => {
    it('should capture a payment intent', async () => {
      const result = await service.capturePaymentIntent('pi_test123');

      expect(result).toBeDefined();
      expect(mockPaymentIntents.capture).toHaveBeenCalledTimes(1);
    });

    it('should capture partial amount', async () => {
      await service.capturePaymentIntent('pi_test123', 500);

      expect(mockPaymentIntents.capture).toHaveBeenCalledWith(
        'pi_test123',
        { amount_to_capture: 500 },
        expect.any(Object)
      );
    });
  });

  describe('cancelPaymentIntent', () => {
    it('should cancel a payment intent', async () => {
      const result = await service.cancelPaymentIntent('pi_test123');

      expect(result).toBeDefined();
      expect(result.status).toBe(PaymentIntentStatus.CANCELED);
      expect(mockPaymentIntents.cancel).toHaveBeenCalledTimes(1);
    });

    it('should cancel with reason', async () => {
      await service.cancelPaymentIntent('pi_test123', 'requested_by_customer');

      expect(mockPaymentIntents.cancel).toHaveBeenCalledWith(
        'pi_test123',
        { cancellation_reason: 'requested_by_customer' }
      );
    });
  });

  describe('listPaymentIntents', () => {
    it('should list payment intents', async () => {
      const result = await service.listPaymentIntents({ limit: 10 });

      expect(result).toBeDefined();
      expect(result.paymentIntents).toHaveLength(1);
      expect(result.hasMore).toBe(false);
    });

    it('should filter by customer', async () => {
      await service.listPaymentIntents({ customerId: 'cus_test123' });

      expect(mockPaymentIntents.list).toHaveBeenCalledWith(
        expect.objectContaining({
          customer: 'cus_test123',
        })
      );
    });
  });

  describe('searchPaymentIntents', () => {
    it('should search payment intents', async () => {
      const result = await service.searchPaymentIntents('status:"succeeded"');

      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(mockPaymentIntents.search).toHaveBeenCalledWith({
        query: 'status:"succeeded"',
        limit: 100,
      });
    });

    it('should throw error for empty query', async () => {
      await expect(service.searchPaymentIntents('')).rejects.toThrow(
        'Search query is required'
      );
    });
  });

  describe('createSimplePaymentIntent', () => {
    it('should create a simple payment intent', async () => {
      const result = await service.createSimplePaymentIntent(10, 'usd');

      expect(result).toBeDefined();
      expect(mockPaymentIntents.create).toHaveBeenCalledTimes(1);
    });

    it('should create with customer ID', async () => {
      await service.createSimplePaymentIntent(10, 'usd', 'cus_test123');

      expect(mockPaymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          customer: 'cus_test123',
        }),
        expect.any(Object)
      );
    });
  });
});
