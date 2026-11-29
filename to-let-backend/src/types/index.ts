import type { PrismaClient } from '@prisma/client';
import type { FastifyRequest, FastifyReply } from 'fastify';

export interface JwtUserPayload {
  sub: string;
  email: string;
  role?: string;
  jti: string;
  iat?: number;
  exp?: number;
}

export interface UserCachedPermissions {
  role: string;
  permissions: string[];
  cachedAt: number;
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtUserPayload;
    user: JwtUserPayload;
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requirePermissions: (permissions: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireRoles: (roles: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    signAccessToken: (user: { id: string; email: string; role?: string }) => string;
    revokeToken: (jti: string, ttlSeconds?: number) => Promise<void>;
  }

  interface FastifyRequest {
    user: JwtUserPayload;
  }
}
