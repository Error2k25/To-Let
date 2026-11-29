import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify';
import type { UserCachedPermissions } from '../types/index.js';

const PERMISSION_CACHE_TTL = 600; // 10 minutes in seconds

/**
 * Fastify-Native Dynamic RBAC Plugin.
 * - Resolves user roles and permissions dynamically from PostgreSQL (Prisma).
 * - Caches resolved permissions in Redis for fast access.
 * - Enforces dynamic permissions and roles via native Fastify pre-handlers.
 */
const rbacPlugin: FastifyPluginAsync = async (fastify) => {
  /**
   * Helper function to fetch or cache user permissions
   */
  async function getUserPermissions(userId: string): Promise<UserCachedPermissions> {
    const cacheKey = `user:perms:${userId}`;
    const cached = await fastify.redis.get(cacheKey);

    if (cached) {
      try {
        return JSON.parse(cached) as UserCachedPermissions;
      } catch {
        // Fall through to database on parse error
      }
    }

    const user = await fastify.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return { role: '', permissions: [], cachedAt: Date.now() };
    }

    const permissions = user.role.rolePermissions.map((rp) => rp.permission.name);

    const result: UserCachedPermissions = {
      role: user.role.name,
      permissions,
      cachedAt: Date.now(),
    };

    await fastify.redis.set(cacheKey, JSON.stringify(result), 'EX', PERMISSION_CACHE_TTL);
    return result;
  }

  /**
   * Pre-handler to require specific dynamic permissions
   */
  fastify.decorate('requirePermissions', function (requiredPermissions: string[]) {
    return async function (request: FastifyRequest, reply: FastifyReply) {
      if (!request.user || !request.user.sub) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Authentication required before checking permissions',
        });
      }

      const { role, permissions } = await getUserPermissions(request.user.sub);

      // Super admin bypasses permission checks
      if (role === 'ADMIN') {
        return;
      }

      const hasAll = requiredPermissions.every((p) => permissions.includes(p));
      if (!hasAll) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: `Missing required permissions: ${requiredPermissions.join(', ')}`,
        });
      }
    };
  });

  /**
   * Pre-handler to require specific roles
   */
  fastify.decorate('requireRoles', function (allowedRoles: string[]) {
    return async function (request: FastifyRequest, reply: FastifyReply) {
      if (!request.user || !request.user.sub) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Authentication required before checking roles',
        });
      }

      const { role } = await getUserPermissions(request.user.sub);

      const hasRole = allowedRoles.includes(role);
      if (!hasRole) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: `Access denied. Requires one of roles: ${allowedRoles.join(', ')}`,
        });
      }
    };
  });
};

/**
 * Cache invalidation utilities
 */
export async function invalidateUserPermissions(redis: any, userId: string): Promise<void> {
  await redis.del(`user:perms:${userId}`);
}

export async function invalidateAllUserPermissions(redis: any): Promise<void> {
  const stream = redis.scanStream({ match: 'user:perms:*', count: 100 });
  const keys: string[] = [];
  for await (const resultKeys of stream) {
    keys.push(...resultKeys);
  }
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

export default fp(rbacPlugin, {
  name: 'rbac-plugin',
  dependencies: ['prisma-plugin', 'redis-plugin', 'jwt-auth-plugin'],
});
