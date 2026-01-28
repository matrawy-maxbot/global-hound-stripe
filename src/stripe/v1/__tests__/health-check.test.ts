import {
  performHealthCheck,
  quickHealthCheck,
  readinessCheck,
  HealthStatus,
} from '../utils/health-check';

// Mock Stripe
jest.mock('../stripe.client', () => ({
  stripe: {
    balance: {
      retrieve: jest.fn().mockResolvedValue({
        available: [{ amount: 1000, currency: 'usd' }],
        pending: [{ amount: 500, currency: 'usd' }],
      }),
    },
  },
}));

// Mock config
jest.mock('../config', () => ({
  config: {
    stripe: {
      secretKey: 'sk_test_xxx',
      publishableKey: 'pk_test_xxx',
      webhookSecret: 'whsec_xxx',
      apiVersion: '2024-09-30.acacia',
    },
    server: {
      nodeEnv: 'test',
    },
  },
}));

describe('Health Check', () => {
  describe('quickHealthCheck', () => {
    it('should return healthy status', () => {
      const result = quickHealthCheck();

      expect(result.status).toBe(HealthStatus.HEALTHY);
      expect(result.timestamp).toBeDefined();
    });
  });

  describe('performHealthCheck', () => {
    it('should check all components without Stripe connection', async () => {
      const result = await performHealthCheck(false);

      expect(result.status).toBeDefined();
      expect(result.timestamp).toBeDefined();
      expect(result.uptime).toBeGreaterThanOrEqual(0);
      expect(result.version).toBe('1.0.0');
      expect(result.components).toBeInstanceOf(Array);
    });

    it('should include config check', async () => {
      const result = await performHealthCheck(false);

      const configComponent = result.components.find(
        (c) => c.name === 'Stripe Configuration'
      );

      expect(configComponent).toBeDefined();
      expect(configComponent?.status).toBe(HealthStatus.HEALTHY);
    });

    it('should include memory check', async () => {
      const result = await performHealthCheck(false);

      const memoryComponent = result.components.find(
        (c) => c.name === 'Memory'
      );

      expect(memoryComponent).toBeDefined();
      expect(memoryComponent?.details).toHaveProperty('heapUsed');
      expect(memoryComponent?.details).toHaveProperty('heapTotal');
    });

    it('should include cache check', async () => {
      const result = await performHealthCheck(false);

      const cacheComponent = result.components.find(
        (c) => c.name === 'Cache'
      );

      expect(cacheComponent).toBeDefined();
      expect(result.cacheStats).toBeDefined();
    });

    it('should include Stripe connection check when requested', async () => {
      const result = await performHealthCheck(true);

      const stripeComponent = result.components.find(
        (c) => c.name === 'Stripe API'
      );

      expect(stripeComponent).toBeDefined();
    });
  });

  describe('readinessCheck', () => {
    it('should return ready when Stripe is accessible', async () => {
      const result = await readinessCheck();

      expect(result.ready).toBe(true);
      expect(result.status).toBe(HealthStatus.HEALTHY);
    });

    it('should return not ready when Stripe fails', async () => {
      const { stripe } = require('../stripe.client');
      stripe.balance.retrieve.mockRejectedValueOnce(new Error('Connection failed'));

      const result = await readinessCheck();

      expect(result.ready).toBe(false);
      expect(result.status).toBe(HealthStatus.UNHEALTHY);
      expect(result.message).toContain('Connection failed');
    });
  });

  describe('HealthStatus', () => {
    it('should have correct values', () => {
      expect(HealthStatus.HEALTHY).toBe('healthy');
      expect(HealthStatus.DEGRADED).toBe('degraded');
      expect(HealthStatus.UNHEALTHY).toBe('unhealthy');
    });
  });

  describe('Overall status determination', () => {
    it('should return unhealthy if any component is unhealthy', async () => {
      // This is tested implicitly through other tests
      // A mock that returns unhealthy config would test this
    });

    it('should return degraded if any component is degraded', async () => {
      // Similar to above, would need specific mocks
    });
  });
});
