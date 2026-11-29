import { Type, type Static } from '@sinclair/typebox';

export const AdminUserQuerySchema = Type.Object({
  role: Type.Optional(Type.String()),
  isActive: Type.Optional(Type.Boolean()),
  search: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type AdminUserQuery = Static<typeof AdminUserQuerySchema>;

export const UpdateUserStatusBodySchema = Type.Object({
  isActive: Type.Boolean(),
});
export type UpdateUserStatusBody = Static<typeof UpdateUserStatusBodySchema>;

export const UpdateUserRoleBodySchema = Type.Object({
  roleName: Type.String({ minLength: 2 }),
});
export type UpdateUserRoleBody = Static<typeof UpdateUserRoleBodySchema>;
export const AssignRoleBodySchema = UpdateUserRoleBodySchema;
export type AssignRoleBody = UpdateUserRoleBody;

export const CreateRoleBodySchema = Type.Object({
  name: Type.String({ minLength: 2, maxLength: 50 }),
  description: Type.Optional(Type.String({ maxLength: 200 })),
  permissionNames: Type.Optional(Type.Array(Type.String())),
});
export type CreateRoleBody = Static<typeof CreateRoleBodySchema>;

export const AssignPermissionsToRoleBodySchema = Type.Object({
  permissionNames: Type.Array(Type.String()),
});
export type AssignPermissionsToRoleBody = Static<typeof AssignPermissionsToRoleBodySchema>;

export const AdminListingQuerySchema = Type.Object({
  status: Type.Optional(Type.String()),
  city: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 10, minimum: 1, maximum: 100 })),
});
export type AdminListingQuery = Static<typeof AdminListingQuerySchema>;

export const UpdateListingStatusBodySchema = Type.Object({
  status: Type.Union([
    Type.Literal('AVAILABLE'),
    Type.Literal('RENTED'),
    Type.Literal('ARCHIVED'),
  ]),
});
export type UpdateListingStatusBody = Static<typeof UpdateListingStatusBodySchema>;

export const AuditLogQuerySchema = Type.Object({
  adminId: Type.Optional(Type.String()),
  targetResource: Type.Optional(Type.String()),
  page: Type.Optional(Type.Integer({ default: 1, minimum: 1 })),
  limit: Type.Optional(Type.Integer({ default: 20, minimum: 1, maximum: 100 })),
});
export type AuditLogQuery = Static<typeof AuditLogQuerySchema>;

export const UserResponseSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  phone: Type.String(),
  roleId: Type.String(),
  role: Type.Optional(Type.String()),
  isActive: Type.Boolean(),
  isVerified: Type.Boolean(),
  createdAt: Type.String(),
});
export type UserResponse = Static<typeof UserResponseSchema>;

export const PaginatedUserResponseSchema = Type.Object({
  items: Type.Array(UserResponseSchema),
  total: Type.Integer(),
  page: Type.Integer(),
  limit: Type.Integer(),
  totalPages: Type.Integer(),
});

export const UserIdParamSchema = Type.Object({
  id: Type.String(),
});
export type UserIdParam = Static<typeof UserIdParamSchema>;

export const RoleIdParamSchema = Type.Object({
  id: Type.String(),
});
export type RoleIdParam = Static<typeof RoleIdParamSchema>;

export const ListingIdParamSchema = Type.Object({
  id: Type.String(),
});
export type ListingIdParam = Static<typeof ListingIdParamSchema>;

export const AdminLoginBodySchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 1 }),
});
export type AdminLoginBody = Static<typeof AdminLoginBodySchema>;
