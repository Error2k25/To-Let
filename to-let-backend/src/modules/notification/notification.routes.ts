import type { FastifyPluginAsync } from 'fastify';
import { NotificationController } from './notification.controller.js';
import { NotificationService } from './notification.service.js';
import { CacheService } from '../../services/cache.service.js';
import { AuditService } from '../../services/audit.service.js';
import {
  CreateNotificationSchema,
  NotificationIdParamSchema,
  NotificationQuerySchema,
  NotificationSchema,
  PaginatedNotificationResponseSchema,
} from './notification.schema.js';
import { GenericMessageResponseSchema as GenericMsg } from '../auth/auth.schema.js';

export const notificationRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db as any, fastify.log);
  const notificationService = new NotificationService(fastify.prisma, cacheService, auditService);
  const controller = new NotificationController(notificationService);

  fastify.post('/', {
    schema: {
      tags: ['Notifications'],
      summary: 'Send or broadcast notification',
      body: CreateNotificationSchema,
      response: { 201: NotificationSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.create,
  });

  fastify.get('/', {
    schema: {
      tags: ['Notifications'],
      summary: 'List user notifications and broadcasts',
      querystring: NotificationQuerySchema,
      response: { 200: PaginatedNotificationResponseSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });

  fastify.patch('/:id/read', {
    schema: {
      tags: ['Notifications'],
      summary: 'Mark single notification as read',
      params: NotificationIdParamSchema,
      response: { 200: NotificationSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.markRead,
  });

  fastify.post('/read-all', {
    schema: {
      tags: ['Notifications'],
      summary: 'Mark all notifications as read',
      response: { 200: GenericMsg },
    },
    preHandler: [fastify.authenticate],
    handler: controller.markAllRead,
  });

  fastify.delete('/:id', {
    schema: {
      tags: ['Notifications'],
      summary: 'Delete notification',
      params: NotificationIdParamSchema,
      response: { 200: GenericMsg },
    },
    preHandler: [fastify.authenticate],
    handler: controller.delete,
  });
};
