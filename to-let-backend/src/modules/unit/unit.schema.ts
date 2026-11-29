import { Type, type Static } from '@sinclair/typebox';

export const UnitSchema = Type.Object({
  id: Type.String(),
  floorId: Type.String(),
  buildingId: Type.String(),
  unitNumber: Type.String(),
  category: Type.String(),
  rentAmount: Type.Number(),
  status: Type.String(),
  sqft: Type.Number(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const CreateUnitSchema = Type.Object({
  floorId: Type.Optional(Type.String()),
  buildingId: Type.Optional(Type.String()),
  unitNumber: Type.String({ minLength: 1, maxLength: 50 }),
  category: Type.String(),
  rentAmount: Type.Number({ minimum: 0 }),
  status: Type.Optional(Type.String()),
  sqft: Type.Optional(Type.Number({ minimum: 0 })),
});

export const UpdateUnitSchema = Type.Object({
  unitNumber: Type.Optional(Type.String()),
  category: Type.Optional(Type.String()),
  rentAmount: Type.Optional(Type.Number()),
  status: Type.Optional(Type.String()),
  sqft: Type.Optional(Type.Number()),
  floorId: Type.Optional(Type.String()),
});
export type CreateUnitBody = Static<typeof CreateUnitSchema>;
export type UpdateUnitBody = Static<typeof UpdateUnitSchema>;
export type UnitResponse = Static<typeof UnitSchema>;

export const UnitIdParamSchema = Type.Object({ id: Type.String() });
export type UnitIdParam = Static<typeof UnitIdParamSchema>;

export const PaginatedUnitResponseSchema = Type.Object({
  items: Type.Array(UnitSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});

export const UnitQuerySchema = Type.Object({
  buildingId: Type.Optional(Type.String()),
  floorId: Type.Optional(Type.String()),
  status: Type.Optional(Type.String()),
  category: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type UnitQuery = Static<typeof UnitQuerySchema>;