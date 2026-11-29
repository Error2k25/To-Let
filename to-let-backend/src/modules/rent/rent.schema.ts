import { Type, type Static } from '@sinclair/typebox';

export const RentRecordSchema = Type.Object({
  id: Type.String(),
  unitId: Type.String(),
  tenantId: Type.String(),
  month: Type.String(),
  amount: Type.Number(),
  status: Type.String(),
  paidAmount: Type.Number(),
  dueDate: Type.Union([Type.String(), Type.Null()]),
  paidAt: Type.Union([Type.String(), Type.Null()]),
  receiptUrl: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  unitNumber: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  tenantName: Type.Optional(Type.Union([Type.String(), Type.Null()])),
});

export const CreateRentRecordSchema = Type.Object({
  unitId: Type.String(),
  tenantId: Type.Optional(Type.String()),
  month: Type.String(),
  amount: Type.Number({ minimum: 0 }),
  dueDate: Type.Optional(Type.String()),
});

export const UpdateRentRecordSchema = Type.Partial(CreateRentRecordSchema);
export type CreateRentRecordBody = Static<typeof CreateRentRecordSchema>;
export type UpdateRentRecordBody = Static<typeof UpdateRentRecordSchema>;
export type RentRecordResponse = Static<typeof RentRecordSchema>;

export const RentRecordIdParamSchema = Type.Object({ id: Type.String() });
export type RentRecordIdParam = Static<typeof RentRecordIdParamSchema>;

export const RentRecordQuerySchema = Type.Object({
  unitId: Type.Optional(Type.String()),
  tenantId: Type.Optional(Type.String()),
  month: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type RentRecordQuery = Static<typeof RentRecordQuerySchema>;

export const PaginatedRentRecordResponseSchema = Type.Object({
  items: Type.Array(RentRecordSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
