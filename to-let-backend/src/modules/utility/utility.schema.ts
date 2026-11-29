import { Type, type Static } from '@sinclair/typebox';

export const UtilityBillSchema = Type.Object({
  id: Type.String(),
  buildingId: Type.Union([Type.String(), Type.Null()]),
  unitId: Type.Union([Type.String(), Type.Null()]),
  type: Type.String(),
  period: Type.String(),
  totalAmount: Type.Number(),
  meterReading: Type.Union([Type.Number(), Type.Null()]),
  splitMode: Type.String(),
  perTenantAmounts: Type.Union([Type.String(), Type.Null()]),
  status: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const CreateUtilityBillSchema = Type.Object({
  buildingId: Type.Optional(Type.String()),
  unitId: Type.Optional(Type.String()),
  type: Type.String(),
  period: Type.String(),
  totalAmount: Type.Number({ minimum: 0 }),
  meterReading: Type.Optional(Type.Number()),
  splitMode: Type.Optional(Type.String()),
  perTenantAmounts: Type.Optional(Type.String()),
});

export const UpdateUtilityBillSchema = Type.Object({
  unitId: Type.Optional(Type.String()),
  type: Type.Optional(Type.String()),
  buildingId: Type.Optional(Type.String()),
  period: Type.Optional(Type.String()),
  totalAmount: Type.Optional(Type.Number()),
  meterReading: Type.Optional(Type.Number()),
  splitMode: Type.Optional(Type.String()),
  perTenantAmounts: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
});
export type CreateUtilityBillBody = Static<typeof CreateUtilityBillSchema>;
export type UpdateUtilityBillBody = Static<typeof UpdateUtilityBillSchema>;
export type UtilityBillResponse = Static<typeof UtilityBillSchema>;

export const UtilityBillIdParamSchema = Type.Object({ id: Type.String() });
export type UtilityBillIdParam = Static<typeof UtilityBillIdParamSchema>;

export const UtilityBillQuerySchema = Type.Object({
  buildingId: Type.Optional(Type.String()),
  unitId: Type.Optional(Type.String()),
  type: Type.Optional(Type.String()),
  period: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type UtilityBillQuery = Static<typeof UtilityBillQuerySchema>;

export const PaginatedUtilityBillResponseSchema = Type.Object({
  items: Type.Array(UtilityBillSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
