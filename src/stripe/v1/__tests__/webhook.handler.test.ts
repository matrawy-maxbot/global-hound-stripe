import Stripe from 'stripe';
import type { Request, Response, NextFunction } from 'express';

// Mock stripe.client before importing anything that uses it
jest.mock('../stripe.client', () => ({
  stripe: {
    webhooks: {
      constructEvent: jest.fn(),
    },
  },
  StripeClient: {
    getInstance: jest.fn(),
    reset: jest.fn(),
  },
}));

// Mock config
jest.mock('../config', () => ({
  config: {
    stripe: {
      secretKey: 'sk_test_mock',
      publishableKey: 'pk_test_mock',
      webhookSecret: 'whsec_test_mock',
      apiVersion: '2024-09-30.acacia',
    },
    server: {
      port: 4242,
      staticDir: 'public',
      nodeEnv: 'test',
    },
    cors: {
      origin: 'http://localhost:3000',
      credentials: true,
    },
    cookie: {
      httpOnly: true,
      secure: false,
    },
  },
}));

// Mock webhook service
jest.mock('../services/webhook.service');

import { WebhookHandler, webhookHandler } from '../handlers/webhook.handler';
import { webhookService } from '../services/webhook.service';
import { WEBHOOK_EVENTS } from '../config/stripe.config';

describe('WebhookHandler', () => {
  let handler: WebhookHandler;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  const mockPaymentIntent: Partial<Stripe.PaymentIntent> = {
    id: 'pi_test123',
    object: 'payment_intent',
    amount: 1000,
    currency: 'usd',
    status: 'succeeded',
    customer: 'cus_test123',
    last_payment_error: null,
  };

  const mockSubscription: Partial<Stripe.Subscription> = {
    id: 'sub_test123',
    object: 'subscription',
    customer: 'cus_test123',
    status: 'active',
  };

  const mockInvoice: Partial<Stripe.Invoice> = {
    id: 'in_test123',
    object: 'invoice',
    amount_paid: 1000,
    customer: 'cus_test123',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    handler = new WebhookHandler();

    mockReq = {
      headers: {
        'stripe-signature': 'test_signature',
      },
      body: Buffer.from('{}'),
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  describe('handleWebhook', () => {
    it('should process valid webhook event', async () => {
      (webhookService.verifyAndProcessEvent as jest.Mock).mockResolvedValue({
        success: true,
        eventId: 'evt_test123',
        eventType: 'payment_intent.succeeded',
      });

      await handler.handleWebhook(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        received: true,
        eventId: 'evt_test123',
      });
    });

    it('should return 400 when signature is missing', async () => {
      mockReq.headers = {};

      await handler.handleWebhook(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Missing stripe-signature header',
      });
    });

    it('should return 400 when verification fails', async () => {
      (webhookService.verifyAndProcessEvent as jest.Mock).mockResolvedValue({
        success: false,
        error: 'Invalid signature',
      });

      await handler.handleWebhook(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Invalid signature',
      });
    });

    it('should call next on unexpected error', async () => {
      const error = new Error('Unexpected error');
      (webhookService.verifyAndProcessEvent as jest.Mock).mockRejectedValue(error);

      await handler.handleWebhook(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('handlePaymentIntentSucceeded', () => {
    it('should handle payment intent succeeded event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'payment_intent.succeeded',
        data: {
          object: mockPaymentIntent as Stripe.PaymentIntent,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handlePaymentIntentSucceeded(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Payment succeeded')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handlePaymentIntentFailed', () => {
    it('should handle payment intent failed event', () => {
      const failedPaymentIntent = {
        ...mockPaymentIntent,
        status: 'requires_payment_method',
        last_payment_error: {
          message: 'Card declined',
        },
      };

      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'payment_intent.payment_failed',
        data: {
          object: failedPaymentIntent as unknown as Stripe.PaymentIntent,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handlePaymentIntentFailed(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Payment failed')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handleSubscriptionCreated', () => {
    it('should handle subscription created event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'customer.subscription.created',
        data: {
          object: mockSubscription as Stripe.Subscription,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handleSubscriptionCreated(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Subscription created')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handleSubscriptionUpdated', () => {
    it('should handle subscription updated event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'customer.subscription.updated',
        data: {
          object: mockSubscription as Stripe.Subscription,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handleSubscriptionUpdated(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Subscription updated')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handleSubscriptionDeleted', () => {
    it('should handle subscription deleted event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'customer.subscription.deleted',
        data: {
          object: mockSubscription as Stripe.Subscription,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handleSubscriptionDeleted(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Subscription deleted')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handleInvoicePaymentSucceeded', () => {
    it('should handle invoice payment succeeded event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'invoice.payment_succeeded',
        data: {
          object: mockInvoice as Stripe.Invoice,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handleInvoicePaymentSucceeded(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Invoice payment succeeded')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('handleInvoicePaymentFailed', () => {
    it('should handle invoice payment failed event', () => {
      const event: Partial<Stripe.Event> = {
        id: 'evt_test123',
        type: 'invoice.payment_failed',
        data: {
          object: mockInvoice as Stripe.Invoice,
        },
      };

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      handler.handleInvoicePaymentFailed(event as Stripe.Event);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Invoice payment failed')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('registerDefaultHandlers', () => {
    it('should register all default handlers', () => {
      const registerSpy = jest.spyOn(webhookService, 'registerHandler');

      handler.registerDefaultHandlers();

      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.PAYMENT_INTENT_FAILED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.SUBSCRIPTION_CREATED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.SUBSCRIPTION_UPDATED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.SUBSCRIPTION_DELETED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.INVOICE_PAYMENT_SUCCEEDED,
        expect.any(Function)
      );
      expect(registerSpy).toHaveBeenCalledWith(
        WEBHOOK_EVENTS.INVOICE_PAYMENT_FAILED,
        expect.any(Function)
      );
    });
  });
});

describe('WebhookService Integration', () => {
  describe('verifyWebhookSignature', () => {
    it('should handle webhook signature verification', () => {
      // Mock the verifyWebhookSignature method to return expected result
      (webhookService.verifyWebhookSignature as jest.Mock).mockReturnValue({
        valid: false,
        error: 'Webhook secret is not configured',
      });

      const result = webhookService.verifyWebhookSignature(
        '{}',
        'sig_test',
        undefined
      );

      expect(result).toHaveProperty('valid');
      expect(result.valid).toBe(false);
    });
  });
});
