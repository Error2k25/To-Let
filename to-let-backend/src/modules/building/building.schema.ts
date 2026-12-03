import { Type, type Static } from '@sinclair/typebox';

export const BuildingSchema = Type.Object({
  id: Type.String(),
  ownerId: Type.String(),
  name: Type.String(),
  address: Type.String(),
  city: Type.String(),
  contactPhone: Type.Union([Type.String(), Type.Null()]),
  isApproved: Type.Boolean(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const CreateBuildingSchema = Type.Object({
  name: Type.String({ minLength: 3, maxLength: 200 }),
  address: Type.String({ minLength: 3, maxLength: 500 }),
  city: Type.String({ minLength: 2, maxLength: 100 }),
  contactPhone: Type.Optional(Type.Union([Type.String({ maxLength: 30 }), Type.Null()])),
  title: Type.Optional(Type.String({ minLength: 3, maxLength: 200 })),
  description: Type.Optional(Type.String({ minLength: 1, maxLength: 1000 })),
  propertyType: Type.Optional(Type.String({ default: 'APARTMENT' })),
  rentAmount: Type.Optional(Type.Number({ minimum: 1 })),
  bedrooms: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  bathrooms: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  images: Type.Optional(Type.Array(Type.String())),
  youtubeUrl: Type.Optional(Type.String({ format: 'uri' })),
});

export const UpdateBuildingSchema = Type.Partial(CreateBuildingSchema);
export type CreateBuildingBody = Static<typeof CreateBuildingSchema>;
export type UpdateBuildingBody = Static<typeof UpdateBuildingSchema>;
export type BuildingResponse = Static<typeof BuildingSchema>;

export const BuildingIdParamSchema = Type.Object({
  id: Type.String(),
});
export type BuildingIdParam = Static<typeof BuildingIdParamSchema>;

export const PaginatedBuildingResponseSchema = Type.Object({
  items: Type.Array(BuildingSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});

export const BuildingQuerySchema = Type.Object({
  ownerId: Type.Optional(Type.String()),
  city: Type.Optional(Type.String()),
  isApproved: Type.Optional(Type.Boolean()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type BuildingQuery = Static<typeof BuildingQuerySchema>;