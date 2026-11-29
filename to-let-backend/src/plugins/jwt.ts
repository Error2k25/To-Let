import crypto from 'node:crypto';
import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';
import type { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import { env } from '../config/env.js';
import type { JwtUserPayload } from '../types/index.js';

/**
 * Fastify-Native JWT Authentication Plugin.
 * - Single access-token model (no refresh tokens).
 * - Cryptographic verification via official @fastify/jwt.
 * - Instantaneous token revocation via Redis blocklisting.
 */
const jwtPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_EXPIRES_IN,
    },
  });

  // Fastify native authenticate pre-handler with dual Header + Cookie support
  fastify.decorate('authenticate', async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      // Support cookie-based authentication if Authorization header is absent
      if (!request.headers.authorization && request.headers.cookie) {
        const cookieMatch = request.headers.cookie.match(/(?:^|;\s*)tolet_session=([^;]+)/);
        if (cookieMatch) {
          request.headers.authorization = `Bearer ${cookieMatch[1]}`;
        }
      }

      await request.jwtVerify();
      const payload = request.user as JwtUserPayload;

      if (payload?.jti) {
        const isRevoked = await fastify.redis.get(`blocklist:jti:${payload.jti}`);
        if (isRevoked) {
          return reply.status(401).send({
            statusCode: 401,
            error: 'Unauthorized',
            message: 'Token has been revoked',
          });
        }
      }
    } catch (err: unknown) {
      const error = err as Error;
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: error.message || 'Authentication required',
      });
    }
  });

  // Helper to sign standardized access tokens
  fastify.decorate('signAccessToken', function (user: { id: string; email: string; role?: string }): string {
    const jti = crypto.randomUUID();
    const token = fastify.jwt.sign({
      sub: user.id,
      email: user.email,
      role: user.role || 'TENANT',
      jti,
    });
    return token;
  });

  // Helper to immediately revoke token on logout via Redis
  fastify.decorate('revokeToken', async function (jti: string, ttlSeconds = 86400): Promise<void> {
    await fastify.redis.set(`blocklist:jti:${jti}`, 'revoked', 'EX', ttlSeconds);
  });
};

export default fp(jwtPlugin, {
  name: 'jwt-auth-plugin',
  dependencies: ['redis-plugin'],
});
