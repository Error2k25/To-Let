import { Type, type Static } from '@sinclair/typebox';

export const DisputeSchema = Type.Object({
  id: Type.String(),
  utilityBillId: Type.String(),
  tenantId: Type.String(),
  reason: Type.String(),
  status: Type.String(),
  resolution: Type.Union([Type.String(), Type.Null()]),
  correctedAmount: Type.Union([Type.Number(), Type.Null()]),
  createdAt: Type.String(),
});

export const CreateDisputeSchema = Type.Object({
  utilityBillId: Type.Optional(Type.String()),
  tenantId: Type.Optional(Type.String()),
  reason: Type.String(),
});

export const UpdateDisputeSchema = Type.Object({
  status: Type.Optional(Type.String()),
  resolution: Type.Optional(Type.String()),
  correctedAmount: Type.Optional(Type.Number()),
});
export type CreateDisputeBody = Static<typeof CreateDisputeSchema>;
export type UpdateDisputeBody = Static<typeof UpdateDisputeSchema>;
export type DisputeResponse = Static<typeof DisputeSchema>;

export const DisputeIdParamSchema = Type.Object({ id: Type.String() });
export type DisputeIdParam = Static<typeof DisputeIdParamSchema>;

export const DisputeQuerySchema = Type.Object({
  utilityBillId: Type.Optional(Type.String()),
  tenantId: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type DisputeQuery = Static<typeof DisputeQuerySchema>;

export const PaginatedDisputeResponseSchema = Type.Object({
  items: Type.Array(DisputeSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
