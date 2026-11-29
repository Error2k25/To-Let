import type { FastifyPluginAsync } from 'fastify';
import { RentController } from './rent.controller.js';
import { RentService } from './rent.service.js';
import { CacheService } from '../../services/cache.service.js';
import { AuditService } from '../../services/audit.service.js';
import { CreateRentRecordSchema, UpdateRentRecordSchema, RentRecordIdParamSchema, RentRecordQuerySchema, RentRecordSchema, PaginatedRentRecordResponseSchema } from './rent.schema.js';
import { GenericMessageResponseSchema as GenericMsg } from '../auth/auth.schema.js';

export const rentRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const rentService = new RentService(fastify.prisma, cacheService, auditService);
  const controller = new RentController(rentService);

  fastify.post('/', {
    schema: { tags: ['Rent'], summary: 'Create rent record', body: CreateRentRecordSchema, response: { 201: RentRecordSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['rent:create'])],
    handler: controller.create,
  });
  fastify.get('/', {
    schema: { tags: ['Rent'], summary: 'List rent records', querystring: RentRecordQuerySchema, response: { 200: PaginatedRentRecordResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get('/:id', {
    schema: { tags: ['Rent'], summary: 'Get rent record', params: RentRecordIdParamSchema, response: { 200: RentRecordSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put('/:id', {
    schema: { tags: ['Rent'], summary: 'Update rent record', params: RentRecordIdParamSchema, body: UpdateRentRecordSchema, response: { 200: RentRecordSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['rent:update'])],
    handler: controller.update,
  });
  fastify.patch('/:id', {
    schema: { tags: ['Rent'], summary: 'Update rent record (partial)', params: RentRecordIdParamSchema, body: UpdateRentRecordSchema, response: { 200: RentRecordSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['rent:update'])],
    handler: controller.update,
  });
  fastify.delete('/:id', {
    schema: { tags: ['Rent'], summary: 'Delete rent record', params: RentRecordIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['rent:delete'])],
    handler: controller.delete,
  });
};
