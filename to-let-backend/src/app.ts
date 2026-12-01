import Fastify, { type FastifyInstance } from 'fastify';
import fastifyMultipart from '@fastify/multipart';
import { createLoggerConfig } from './plugins/logger.js';
import prismaPlugin from './plugins/prisma.js';
import mongodbPlugin from './plugins/mongodb.js';
import redisPlugin from './plugins/redis.js';
import jwtPlugin from './plugins/jwt.js';
import rbacPlugin from './middlewares/rbac.js';
import securityPlugin from './plugins/security.js';
import errorHandlerPlugin from './plugins/error-handler.js';
import { v1Routes } from './routes/v1/index.js';

/**
 * Builds and configures the Fastify application instance.
 * Follows Fastify best practices:
 * - Plugin encapsulation
 * - Schema validation
 * - Async logging
 * - Single access-token authentication
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: createLoggerConfig(),
  });

  // 1. Error Handler
  await app.register(errorHandlerPlugin);

  // Gracefully handle empty application/json bodies (e.g. DELETE or proxy without payload)
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
    const raw = typeof body === 'string' ? body : body.toString('utf-8');
    if (!raw || raw.trim() === '') {
      return done(null, undefined);
    }
    try {
      done(null, JSON.parse(raw));
    } catch (err: any) {
      err.statusCode = 400;
      done(err, undefined);
    }
  });

  // 2. Multipart (file uploads)
  await app.register(fastifyMultipart, { limits: { fields: 20, files: 10, fieldNameSize: 100, fieldSize: 10 * 1024 * 1024 } });

  // 3. Database plugins
  await app.register(prismaPlugin);
  await app.register(mongodbPlugin);
  await app.register(redisPlugin);

  // 4. Security, Rate Limit & Documentation
  await app.register(securityPlugin);

  // 5. Fastify-Native JWT & Dynamic RBAC
  await app.register(jwtPlugin);
  await app.register(rbacPlugin);

  // 5. System Health Check
  app.get('/health', async () => {
    return {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  });

  // 6. Register API Routes
  await app.register(v1Routes, { prefix: '/api/v1' });

  return app;
}
