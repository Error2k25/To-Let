import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateNotificationBody, NotificationQuery } from './notification.schema.js';

export class NotificationService {
  constructor(
    private prisma: PrismaClient,
    private cacheService: CacheService,
    private auditService: AuditService
  ) {}

  async createNotification(data: CreateNotificationBody, actorId: string, ip?: string) {
    const type = data.type || 'ANNOUNCEMENT';

    // Broadcast scenario
    if (data.broadcast || !data.userId) {
      let userQuery: any = { isActive: true };
      if (data.role && data.role !== 'ALL') {
        userQuery.role = { name: data.role.toUpperCase() };
      }
      const users = await this.prisma.user.findMany({
        where: userQuery,
        select: { id: true },
      });

      if (users.length === 0 && data.userId) {
        users.push({ id: data.userId });
      }

      const notifications = await this.prisma.$transaction(
        users.map((u) =>
          this.prisma.notification.create({
            data: {
              userId: u.id,
              role: data.role ?? null,
              title: data.title,
              body: data.body,
              type,
            },
          })
        )
      );

      await this.cacheService.delByPattern('cache:notification:*');
      await this.auditService.logActivity({
        userId: actorId,
        action: 'NOTIFICATION_BROADCAST',
        resource: 'notification',
        details: { targetRole: data.role, count: notifications.length, title: data.title },
        ip,
      });

      const first = notifications[0] || {
        id: 'broadcast',
        userId: actorId,
        role: data.role ?? null,
        title: data.title,
        body: data.body,
        type,
        readAt: null,
        createdAt: new Date(),
      };

      return {
        ...first,
        readAt: first.readAt ? first.readAt.toISOString() : null,
        createdAt: first.createdAt.toISOString(),
      };
    }

    // Direct single user notification
    const notification = await this.prisma.notification.create({
      data: {
        userId: data.userId,
        role: data.role ?? null,
        title: data.title,
        body: data.body,
        type,
      },
    });

    await this.cacheService.delByPattern('cache:notification:*');
    await this.auditService.logActivity({
      userId: actorId,
      action: 'NOTIFICATION_SENT',
      resource: 'notification',
      details: { recipientId: data.userId, title: data.title, type },
      ip,
    });

    return {
      ...notification,
      readAt: notification.readAt ? notification.readAt.toISOString() : null,
      createdAt: notification.createdAt.toISOString(),
    };
  }

  async listUserNotifications(userId: string, roleName: string, query: NotificationQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { userId },
        ...(roleName ? [{ role: roleName.toUpperCase() }] : []),
      ],
    };

    if (query.type) {
      where.type = query.type;
    }

    if (query.unreadOnly) {
      where.readAt = null;
    }

    const [items, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({
        where: {
          ...where,
          readAt: null,
        },
      }),
    ]);

    return {
      items: items.map((n) => ({
        ...n,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
      total,
      unreadCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async markAsRead(id: string, userId: string) {
    const existing = await this.prisma.notification.findUnique({ where: { id } });
    if (!existing) {
      const e: any = new Error('Notification not found');
      e.statusCode = 404;
      throw e;
    }

    const updated = await this.prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return {
      ...updated,
      readAt: updated.readAt?.toISOString() || null,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async markAllAsRead(userId: string, roleName?: string) {
    const where: any = {
      readAt: null,
      OR: [
        { userId },
        ...(roleName ? [{ role: roleName.toUpperCase() }] : []),
      ],
    };

    await this.prisma.notification.updateMany({
      where,
      data: { readAt: new Date() },
    });

    return { message: 'All notifications marked as read' };
  }

  async deleteNotification(id: string, userId: string) {
    const existing = await this.prisma.notification.findUnique({ where: { id } });
    if (!existing) {
      const e: any = new Error('Notification not found');
      e.statusCode = 404;
      throw e;
    }

    await this.prisma.notification.delete({ where: { id } });
    return { message: 'Notification deleted successfully' };
  }
}
