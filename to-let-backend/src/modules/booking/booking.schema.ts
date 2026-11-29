import { Type, type Static } from '@sinclair/typebox';

export const BookingSchema = Type.Object({
  id: Type.String(),
  unitId: Type.String(),
  tenantId: Type.String(),
  month: Type.String(),
  amount: Type.Number(),
  status: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  unit: Type.Optional(Type.Object({
    id: Type.String(),
    unitNumber: Type.String(),
    rentAmount: Type.Number(),
  })),
  tenant: Type.Optional(Type.Object({
    id: Type.String(),
    name: Type.String(),
    phone: Type.Union([Type.String(), Type.Null()]),
  })),
});

export const CreateBookingBodySchema = Type.Object({
  unitId: Type.String({ minLength: 1 }),
});
export type CreateBookingBody = Static<typeof CreateBookingBodySchema>;

export const UpdateBookingStatusBodySchema = Type.Object({
  status: Type.Union([
    Type.Literal('APPROVED'),
    Type.Literal('REJECTED'),
    Type.Literal('CANCELLED'),
  ]),
});
export type UpdateBookingStatusBody = Static<typeof UpdateBookingStatusBodySchema>;

export const BookingIdParamSchema = Type.Object({
  id: Type.String(),
});
export type BookingIdParam = Static<typeof BookingIdParamSchema>;
