import { Type, type Static } from '@sinclair/typebox';

export const MaintenanceSchema = Type.Object({
  id: Type.String(),
  unitId: Type.String(),
  tenantId: Type.String(),
  category: Type.String(),
  description: Type.String(),
  status: Type.String(),
  assignedTo: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  resolvedAt: Type.Union([Type.String(), Type.Null()]),
  expense: Type.Number(),
});

export const CreateMaintenanceSchema = Type.Object({
  unitId: Type.Optional(Type.String()),
  tenantId: Type.Optional(Type.String()),
  category: Type.String(),
  description: Type.String(),
  title: Type.Optional(Type.String()),
  priority: Type.Optional(Type.String()),
  assignedTo: Type.Optional(Type.String()),
});

export const UpdateMaintenanceSchema = Type.Object({
  category: Type.Optional(Type.String()),
  description: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  assignedTo: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  expense: Type.Optional(Type.Number()),
});
export type CreateMaintenanceBody = Static<typeof CreateMaintenanceSchema>;
export type UpdateMaintenanceBody = Static<typeof UpdateMaintenanceSchema>;
export type MaintenanceResponse = Static<typeof MaintenanceSchema>;

export const MaintenanceIdParamSchema = Type.Object({ id: Type.String() });
export type MaintenanceIdParam = Static<typeof MaintenanceIdParamSchema>;

export const MaintenanceQuerySchema = Type.Object({
  unitId: Type.Optional(Type.String()),
  tenantId: Type.Optional(Type.String()),
  category: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  assignedTo: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type MaintenanceQuery = Static<typeof MaintenanceQuerySchema>;

export const PaginatedMaintenanceResponseSchema = Type.Object({
  items: Type.Array(MaintenanceSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
