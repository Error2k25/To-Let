import { Type, type Static } from '@sinclair/typebox';

export const UpdateProfileBodySchema = Type.Object({
  firstName: Type.Optional(Type.String({ minLength: 1, maxLength: 50 })),
  lastName: Type.Optional(Type.String({ minLength: 1, maxLength: 50 })),
  phone: Type.Optional(Type.String({ minLength: 6, maxLength: 20 })),
  profilePhoto: Type.Optional(Type.String()),
});
export type UpdateProfileBody = Static<typeof UpdateProfileBodySchema>;

export const UserProfileResponseSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  phone: Type.Union([Type.String(), Type.Null()]),
  profilePhoto: Type.Union([Type.String(), Type.Null()]),
  isActive: Type.Boolean(),
  isVerified: Type.Boolean(),
  role: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});
