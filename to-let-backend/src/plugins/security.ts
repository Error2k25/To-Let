import fp from 'fastify-plugin';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import type { FastifyPluginAsync } from 'fastify';
import { env } from '../config/env.js';

/**
 * Security and API Documentation Plugin.
 * - Helmet for HTTP security headers
 * - CORS for cross-origin management
 * - Redis-backed distributed rate limiting
 * - OpenAPI / Swagger specifications and Swagger UI
 */
const securityPlugin: FastifyPluginAsync = async (fastify) => {
  // CORS
  await fastify.register(fastifyCors, {
    origin: true,
    credentials: true,
  });

  // Helmet (CSP relaxed for swagger-ui)
  await fastify.register(fastifyHelmet, {
    contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
  });

  // Distributed Rate Limiting via Redis
  const isTest = process.env.NODE_ENV === 'test' || env.NODE_ENV === 'test';
  await fastify.register(fastifyRateLimit, {
    max: isTest ? 10000 : env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_TIME_WINDOW,
    redis: fastify.redis,
    keyGenerator: (request) => request.headers['x-forwarded-for']?.toString() || request.ip,
  });

  // OpenAPI Swagger Specification
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'To-Let Rental API',
        description: 'Modular Fastify backend with PostgreSQL (Prisma), MongoDB, Redis & Dynamic RBAC',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      security: [{ bearerAuth: [] }],
    },
  });

  // Swagger UI
  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });

  fastify.log.info('Security & Swagger documentation registered at /docs');
};

export default fp(securityPlugin, {
  name: 'security-plugin',
  dependencies: ['redis-plugin'],
});
