import fp from 'fastify-plugin';
import fastifyRedis from '@fastify/redis';
import type { FastifyPluginAsync } from 'fastify';
import { env } from '../config/env.js';

/**
 * Redis Plugin using official @fastify/redis adapter.
 * Used for:
 * 1. Distributed rate limiting (@fastify/rate-limit)
 * 2. Instantaneous access-token blocklisting on logout
 * 3. Dynamic RBAC user permission caching
 * 4. Hot listing query cache
 */
const redisPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyRedis, {
    url: env.REDIS_URL,
    closeClient: true,
  });

  fastify.log.info('Connected to Redis via @fastify/redis');
};

export default fp(redisPlugin, {
  name: 'redis-plugin',
});
