import { Type, type Static } from '@sinclair/typebox';

export const PropertyListingSchema = Type.Object({
  id: Type.String(),
  landlordId: Type.String(),
  title: Type.String(),
  description: Type.String(),
  propertyType: Type.String(),
  address: Type.String(),
  city: Type.String(),
  rentAmount: Type.Number(),
  bedrooms: Type.Integer(),
  bathrooms: Type.Integer(),
  isAvailable: Type.Boolean(),
  status: Type.String(),
  images: Type.Array(Type.String()),
  youtubeUrl: Type.Optional(Type.String({ format: 'uri' })),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  landlord: Type.Optional(Type.Object({
    id: Type.String(),
    firstName: Type.String(),
    lastName: Type.String(),
    email: Type.String(),
    phone: Type.Union([Type.String(), Type.Null()]),
  })),
});

export const CreateListingBodySchema = Type.Object({
  title: Type.String({ minLength: 3, maxLength: 200 }),
  description: Type.String({ minLength: 10 }),
  propertyType: Type.Optional(Type.String({ default: 'APARTMENT' })),
  address: Type.String({ minLength: 3, maxLength: 200 }),
  city: Type.String({ minLength: 2, maxLength: 100 }),
  rentAmount: Type.Number({ minimum: 1 }),
  bedrooms: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  bathrooms: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  images: Type.Optional(Type.Array(Type.String())),
  youtubeUrl: Type.Optional(Type.String({ format: 'uri' })),
});
export type CreateListingBody = Static<typeof CreateListingBodySchema>;

export const UpdateListingBodySchema = Type.Partial(CreateListingBodySchema);
export type UpdateListingBody = Static<typeof UpdateListingBodySchema>;

export const ListingQuerySchema = Type.Object({
  city: Type.Optional(Type.String()),
  propertyType: Type.Optional(Type.String()),
  minRent: Type.Optional(Type.Number()),
  maxRent: Type.Optional(Type.Number()),
  bedrooms: Type.Optional(Type.Integer()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type ListingQuery = Static<typeof ListingQuerySchema>;

export const ListingIdParamSchema = Type.Object({
  id: Type.String(),
});
export type ListingIdParam = Static<typeof ListingIdParamSchema>;

export const PaginatedListingResponseSchema = Type.Object({
  items: Type.Array(PropertyListingSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});
