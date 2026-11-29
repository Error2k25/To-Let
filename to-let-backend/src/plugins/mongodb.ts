import fp from 'fastify-plugin';
import fastifyMongodb from '@fastify/mongodb';
import type { FastifyPluginAsync } from 'fastify';
import { env } from '../config/env.js';

/**
 * MongoDB Plugin using official @fastify/mongodb adapter.
 * Used for high-volume activity logs, administrative audit trails, and tenant-landlord chat/inquiries.
 */
const mongodbPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(fastifyMongodb, {
    forceClose: true,
    url: env.MONGODB_URL,
  });

  fastify.log.info('Connected to MongoDB via @fastify/mongodb');
};

export default fp(mongodbPlugin, {
  name: 'mongodb-plugin',
});
