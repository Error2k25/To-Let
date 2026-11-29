import type { FastifyRequest, FastifyReply } from 'fastify';
import type { NotificationService } from './notification.service.js';
import type {
  CreateNotificationBody,
  NotificationQuery,
  NotificationIdParam,
} from './notification.schema.js';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  create = async (
    request: FastifyRequest<{ Body: CreateNotificationBody }>,
    reply: FastifyReply
  ) => {
    const actorId = (request.user as any)?.sub || 'system';
    const notification = await this.notificationService.createNotification(
      request.body,
      actorId,
      request.ip
    );
    return reply.status(201).send(notification);
  };

  list = async (
    request: FastifyRequest<{ Querystring: NotificationQuery }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub;
    const roleName = (request.user as any)?.role || '';
    const result = await this.notificationService.listUserNotifications(
      userId,
      roleName,
      request.query
    );
    return reply.status(200).send(result);
  };

  markRead = async (
    request: FastifyRequest<{ Params: NotificationIdParam }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub;
    const result = await this.notificationService.markAsRead(request.params.id, userId);
    return reply.status(200).send(result);
  };

  markAllRead = async (
    request: FastifyRequest,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub;
    const roleName = (request.user as any)?.role || '';
    const result = await this.notificationService.markAllAsRead(userId, roleName);
    return reply.status(200).send(result);
  };

  delete = async (
    request: FastifyRequest<{ Params: NotificationIdParam }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub;
    const result = await this.notificationService.deleteNotification(request.params.id, userId);
    return reply.status(200).send(result);
  };
}
