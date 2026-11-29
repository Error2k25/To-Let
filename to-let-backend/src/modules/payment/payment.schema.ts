import { Type, type Static } from '@sinclair/typebox';

export const PaymentSchema = Type.Object({
  id: Type.String(),
  tenantId: Type.String(),
  rentRecordId: Type.Union([Type.String(), Type.Null()]),
  utilityBillId: Type.Union([Type.String(), Type.Null()]),
  amount: Type.Number(),
  method: Type.String(),
  transactionId: Type.Union([Type.String(), Type.Null()]),
  status: Type.String(),
  receiptUrl: Type.Union([Type.String(), Type.Null()]),
  paidAt: Type.String(),
  createdAt: Type.String(),
});

export const CreatePaymentSchema = Type.Object({
  tenantId: Type.Optional(Type.String()),
  rentRecordId: Type.Optional(Type.String()),
  utilityBillId: Type.Optional(Type.String()),
  amount: Type.Number({ minimum: 0 }),
  method: Type.Optional(Type.String()),
  paymentMethod: Type.Optional(Type.String()),
  transactionId: Type.Optional(Type.String()),
  paidAt: Type.Optional(Type.String()),
  notes: Type.Optional(Type.String()),
});

export const UpdatePaymentSchema = Type.Object({
  tenantId: Type.Optional(Type.String()),
  rentRecordId: Type.Optional(Type.String()),
  utilityBillId: Type.Optional(Type.String()),
  amount: Type.Optional(Type.Number({ minimum: 0 })),
  method: Type.Optional(Type.String()),
  transactionId: Type.Optional(Type.String()),
  paidAt: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
});
export type CreatePaymentBody = Static<typeof CreatePaymentSchema>;
export type UpdatePaymentBody = Static<typeof UpdatePaymentSchema>;
export type PaymentResponse = Static<typeof PaymentSchema>;

export const PaymentIdParamSchema = Type.Object({ id: Type.String() });
export type PaymentIdParam = Static<typeof PaymentIdParamSchema>;

export const PaymentQuerySchema = Type.Object({
  tenantId: Type.Optional(Type.String()),
  method: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type PaymentQuery = Static<typeof PaymentQuerySchema>;

export const PaginatedPaymentResponseSchema = Type.Object({
  items: Type.Array(PaymentSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
