import { Cache, priceCache, customerCache, clearAllCaches, getAllCacheStats } from '../utils/cache';

describe('Cache', () => {
  let cache: Cache<string>;

  beforeEach(() => {
    cache = new Cache<string>({
      ttl: 1000, // 1 second
      maxSize: 5,
      cleanupInterval: 60000, // لا نريد تنظيف أثناء الاختبار
    });
  });

  afterEach(() => {
    cache.stopCleanup();
  });

  describe('set and get', () => {
    it('should store and retrieve values', () => {
      cache.set('key1', 'value1');
      expect(cache.get('key1')).toBe('value1');
    });

    it('should return undefined for missing keys', () => {
      expect(cache.get('nonexistent')).toBeUndefined();
    });

    it('should return undefined for expired values', async () => {
      cache.set('key1', 'value1', 50); // 50ms TTL
      
      expect(cache.get('key1')).toBe('value1');
      
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      expect(cache.get('key1')).toBeUndefined();
    });
  });

  describe('has', () => {
    it('should return true for existing keys', () => {
      cache.set('key1', 'value1');
      expect(cache.has('key1')).toBe(true);
    });

    it('should return false for missing keys', () => {
      expect(cache.has('nonexistent')).toBe(false);
    });

    it('should return false for expired keys', async () => {
      cache.set('key1', 'value1', 50);
      
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      expect(cache.has('key1')).toBe(false);
    });
  });

  describe('delete', () => {
    it('should remove values', () => {
      cache.set('key1', 'value1');
      expect(cache.delete('key1')).toBe(true);
      expect(cache.get('key1')).toBeUndefined();
    });

    it('should return false for missing keys', () => {
      expect(cache.delete('nonexistent')).toBe(false);
    });
  });

  describe('clear', () => {
    it('should remove all values', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.clear();
      
      expect(cache.size).toBe(0);
      expect(cache.get('key1')).toBeUndefined();
      expect(cache.get('key2')).toBeUndefined();
    });
  });

  describe('size', () => {
    it('should return correct size', () => {
      expect(cache.size).toBe(0);
      
      cache.set('key1', 'value1');
      expect(cache.size).toBe(1);
      
      cache.set('key2', 'value2');
      expect(cache.size).toBe(2);
    });
  });

  describe('LRU eviction', () => {
    it('should evict least recently used items', async () => {
      // Fill cache to max size
      cache.set('key1', 'value1');
      await new Promise(resolve => setTimeout(resolve, 10));
      cache.set('key2', 'value2');
      await new Promise(resolve => setTimeout(resolve, 10));
      cache.set('key3', 'value3');
      await new Promise(resolve => setTimeout(resolve, 10));
      cache.set('key4', 'value4');
      await new Promise(resolve => setTimeout(resolve, 10));
      cache.set('key5', 'value5');
      
      // Access key1 to make it recently used
      await new Promise(resolve => setTimeout(resolve, 10));
      cache.get('key1');
      
      // Add new item, should evict key2 (least recently used)
      cache.set('key6', 'value6');
      
      expect(cache.size).toBe(5);
      expect(cache.get('key1')).toBe('value1'); // Still present
      expect(cache.get('key6')).toBe('value6'); // New item present
    });
  });

  describe('getOrSet', () => {
    it('should return existing value without calling factory', async () => {
      cache.set('key1', 'existing');
      const factory = jest.fn().mockResolvedValue('new');
      
      const result = await cache.getOrSet('key1', factory);
      
      expect(result).toBe('existing');
      expect(factory).not.toHaveBeenCalled();
    });

    it('should call factory and store result for missing keys', async () => {
      const factory = jest.fn().mockResolvedValue('new');
      
      const result = await cache.getOrSet('key1', factory);
      
      expect(result).toBe('new');
      expect(factory).toHaveBeenCalledTimes(1);
      expect(cache.get('key1')).toBe('new');
    });
  });

  describe('keys and values', () => {
    it('should return all keys', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      const keys = cache.keys();
      
      expect(keys).toContain('key1');
      expect(keys).toContain('key2');
      expect(keys).toHaveLength(2);
    });

    it('should return all values', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      const values = cache.values();
      
      expect(values).toContain('value1');
      expect(values).toContain('value2');
      expect(values).toHaveLength(2);
    });
  });

  describe('touch', () => {
    it('should update expiration time', async () => {
      cache.set('key1', 'value1', 100);
      
      // Wait a bit
      await new Promise((resolve) => setTimeout(resolve, 50));
      
      // Touch to extend TTL
      cache.touch('key1', 200);
      
      // Wait past original expiration
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      // Should still be valid
      expect(cache.get('key1')).toBe('value1');
    });

    it('should return false for missing keys', () => {
      expect(cache.touch('nonexistent')).toBe(false);
    });
  });

  describe('getStats', () => {
    it('should track hits and misses', () => {
      cache.set('key1', 'value1');
      
      cache.get('key1'); // hit
      cache.get('key1'); // hit
      cache.get('nonexistent'); // miss
      
      const stats = cache.getStats();
      
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
      expect(stats.hitRate).toBeCloseTo(2 / 3, 2);
    });
  });

  describe('cleanup', () => {
    it('should remove expired entries', async () => {
      cache.set('key1', 'value1', 50);
      cache.set('key2', 'value2', 200);
      
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      const removed = cache.cleanup();
      
      expect(removed).toBe(1);
      expect(cache.get('key1')).toBeUndefined();
      expect(cache.get('key2')).toBe('value2');
    });
  });
});

describe('Global Caches', () => {
  beforeEach(() => {
    clearAllCaches();
  });

  it('should clear all caches', () => {
    priceCache.set('price1', { id: 'price_1' });
    customerCache.set('cust1', { id: 'cus_1' });
    
    clearAllCaches();
    
    expect(priceCache.size).toBe(0);
    expect(customerCache.size).toBe(0);
  });

  it('should get stats for all caches', () => {
    const stats = getAllCacheStats();
    
    expect(stats).toHaveProperty('price');
    expect(stats).toHaveProperty('customer');
    expect(stats).toHaveProperty('subscription');
    expect(stats).toHaveProperty('balance');
  });
});
