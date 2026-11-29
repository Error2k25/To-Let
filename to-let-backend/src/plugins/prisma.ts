import fp from 'fastify-plugin';
import { PrismaClient } from '@prisma/client';
import type { FastifyPluginAsync } from 'fastify';

/**
 * Encapsulated Prisma Plugin.
 * Exclusively provides PostgreSQL database connectivity via Prisma ORM.
 * Direct PostgreSQL clients (such as pg or pg-pool) are strictly forbidden.
 */
const prismaPlugin: FastifyPluginAsync = async (fastify) => {
  const prisma = new PrismaClient({
    log: fastify.log.level === 'debug'
      ? ['query', 'info', 'warn', 'error']
      : ['warn', 'error'],
  });

  await prisma.$connect();
  fastify.log.info('Connected to PostgreSQL via Prisma Client');

  fastify.decorate('prisma', prisma);

  fastify.addHook('onClose', async () => {
    fastify.log.info('Disconnecting Prisma Client...');
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin, {
  name: 'prisma-plugin',
});
