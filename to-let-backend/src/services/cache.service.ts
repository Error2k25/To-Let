import type { FastifyRedis } from '@fastify/redis';
import type { FastifyBaseLogger } from 'fastify';

/**
 * Reusable Cache Service backed by Redis.
 * Handles JSON serialization, TTL expiration, and prefix tagging.
 */
export class CacheService {
  private redis: FastifyRedis;
  private logger: FastifyBaseLogger;

  constructor(redis: FastifyRedis, logger: FastifyBaseLogger) {
    this.redis = redis;
    this.logger = logger;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await this.redis.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (err) {
      this.logger.warn({ err, key }, 'Redis cache get error');
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (err) {
      this.logger.warn({ err, key }, 'Redis cache set error');
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (err) {
      this.logger.warn({ err, key }, 'Redis cache del error');
    }
  }

  async delByPattern(pattern: string): Promise<void> {
    try {
      const stream = (this.redis as any).scanStream({ match: pattern, count: 100 });
      const keys: string[] = [];
      for await (const resultKeys of stream) {
        keys.push(...resultKeys);
      }
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (err) {
      this.logger.warn({ err, pattern }, 'Redis cache delByPattern error');
    }
  }
}
