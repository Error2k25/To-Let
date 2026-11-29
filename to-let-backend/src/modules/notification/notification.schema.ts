import { Type, type Static } from '@sinclair/typebox';

export const NotificationTypeEnum = Type.Union([
  Type.Literal('RENT_DUE'),
  Type.Literal('UTILITY_BILL'),
  Type.Literal('PAYMENT_CONFIRMED'),
  Type.Literal('MAINTENANCE_UPDATE'),
  Type.Literal('ANNOUNCEMENT'),
  Type.Literal('OVERDUE_ALERT'),
]);

export const NotificationSchema = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  role: Type.Union([Type.String(), Type.Null()]),
  title: Type.String(),
  body: Type.String(),
  type: Type.String(),
  readAt: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
});

export const CreateNotificationSchema = Type.Object({
  userId: Type.Optional(Type.String()),
  role: Type.Optional(Type.String()),
  title: Type.String({ minLength: 2, maxLength: 200 }),
  body: Type.String({ minLength: 2, maxLength: 2000 }),
  type: Type.Optional(Type.String()),
  broadcast: Type.Optional(Type.Boolean()),
});

export type CreateNotificationBody = Static<typeof CreateNotificationSchema>;
export type NotificationResponse = Static<typeof NotificationSchema>;

export const NotificationIdParamSchema = Type.Object({ id: Type.String() });
export type NotificationIdParam = Static<typeof NotificationIdParamSchema>;

export const NotificationQuerySchema = Type.Object({
  type: Type.Optional(Type.String()),
  role: Type.Optional(Type.String()),
  unreadOnly: Type.Optional(Type.Boolean()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 20, minimum: 1, maximum: 100 })),
});
export type NotificationQuery = Static<typeof NotificationQuerySchema>;

export const PaginatedNotificationResponseSchema = Type.Object({
  items: Type.Array(NotificationSchema),
  total: Type.Integer(),
  unreadCount: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
