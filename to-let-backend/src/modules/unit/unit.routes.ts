import type { FastifyPluginAsync } from 'fastify';
import { UnitController } from './unit.controller.js';
import { UnitService } from './unit.service.js';
import { CacheService } from '../../services/cache.service.js';
import { AuditService } from '../../services/audit.service.js';
import { CreateUnitSchema, UpdateUnitSchema, UnitIdParamSchema, UnitQuerySchema, UnitSchema, PaginatedUnitResponseSchema } from './unit.schema.js';
import { GenericMessageResponseSchema as GenericMsg } from '../auth/auth.schema.js';

export const unitRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const unitService = new UnitService(fastify.prisma, cacheService, auditService);
  const controller = new UnitController(unitService);

  fastify.post('/', {
    schema: { tags: ['Units'], summary: 'Create unit', body: CreateUnitSchema, response: { 201: UnitSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['unit:create'])],
    handler: controller.create,
  });
  fastify.get('/', {
    schema: { tags: ['Units'], summary: 'List units', querystring: UnitQuerySchema, response: { 200: PaginatedUnitResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get('/:id', {
    schema: { tags: ['Units'], summary: 'Get unit', params: UnitIdParamSchema, response: { 200: UnitSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put('/:id', {
    schema: { tags: ['Units'], summary: 'Update unit', params: UnitIdParamSchema, body: UpdateUnitSchema, response: { 200: UnitSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['unit:update'])],
    handler: controller.update,
  });
  fastify.patch('/:id', {
    schema: { tags: ['Units'], summary: 'Update unit (partial)', params: UnitIdParamSchema, body: UpdateUnitSchema, response: { 200: UnitSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['unit:update'])],
    handler: controller.update,
  });
  fastify.delete('/:id', {
    schema: { tags: ['Units'], summary: 'Delete unit', params: UnitIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['unit:delete'])],
    handler: controller.delete,
  });
};