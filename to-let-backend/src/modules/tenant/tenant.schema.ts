import { Type, type Static } from '@sinclair/typebox';

export const TenantSchema = Type.Object({
  id: Type.String(),
  userId: Type.Union([Type.String(), Type.Null()]),
  name: Type.String(),
  phone: Type.String(),
  nid: Type.Union([Type.String(), Type.Null()]),
  emergencyContact: Type.Union([Type.String(), Type.Null()]),
  moveInDate: Type.Union([Type.String(), Type.Null()]),
  moveOutDate: Type.Union([Type.String(), Type.Null()]),
  deposit: Type.Number(),
  advanceRent: Type.Number(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const CreateTenantSchema = Type.Object({
  name: Type.String({ minLength: 2, maxLength: 100 }),
  phone: Type.String(),
  nid: Type.Optional(Type.String()),
  emergencyContact: Type.Optional(Type.String()),
  moveInDate: Type.Optional(Type.String()),
  deposit: Type.Optional(Type.Number({ minimum: 0 })),
  advanceRent: Type.Optional(Type.Number({ minimum: 0 })),
});

export const UpdateTenantSchema = Type.Partial(CreateTenantSchema);
export type CreateTenantBody = Static<typeof CreateTenantSchema>;
export type UpdateTenantBody = Static<typeof UpdateTenantSchema>;
export type TenantResponse = Static<typeof TenantSchema>;

export const TenantIdParamSchema = Type.Object({ id: Type.String() });
export type TenantIdParam = Static<typeof TenantIdParamSchema>;

export const TenantQuerySchema = Type.Object({
  search: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type TenantQuery = Static<typeof TenantQuerySchema>;

export const PaginatedTenantResponseSchema = Type.Object({
  items: Type.Array(TenantSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
