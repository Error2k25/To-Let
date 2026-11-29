import { Type, type Static } from '@sinclair/typebox';

export const RegisterBodySchema = Type.Object({
  firstName: Type.String({ minLength: 1, maxLength: 50 }),
  lastName: Type.String({ minLength: 1, maxLength: 50 }),
  email: Type.String({ format: 'email' }),
  phone: Type.String({ minLength: 7, maxLength: 20 }),
  password: Type.String({ minLength: 6, maxLength: 100 }),
  role: Type.Optional(Type.Union([
    Type.Literal('TENANT'),
    Type.Literal('LANDLORD'),
    Type.Literal('CARETAKER'),
  ], { default: 'TENANT' })),
});
export type RegisterBody = Static<typeof RegisterBodySchema>;

export const RegisterResponseSchema = Type.Object({
  message: Type.String(),
  userId: Type.String(),
  phone: Type.String(),
  isVerified: Type.Boolean(),
});
export type RegisterResponse = Static<typeof RegisterResponseSchema>;

export const VerifyOtpBodySchema = Type.Object({
  phone: Type.String({ minLength: 7, maxLength: 20 }),
  otp: Type.String({ minLength: 6, maxLength: 6 }),
});
export type VerifyOtpBody = Static<typeof VerifyOtpBodySchema>;

export const ResendOtpBodySchema = Type.Object({
  phone: Type.String({ minLength: 7, maxLength: 20 }),
});
export type ResendOtpBody = Static<typeof ResendOtpBodySchema>;

export const LoginBodySchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 1 }),
});
export type LoginBody = Static<typeof LoginBodySchema>;

export const ChangePasswordBodySchema = Type.Object({
  currentPassword: Type.String({ minLength: 1 }),
  newPassword: Type.String({ minLength: 6, maxLength: 100 }),
});
export type ChangePasswordBody = Static<typeof ChangePasswordBodySchema>;

export const ForgotPasswordBodySchema = Type.Object({
  phone: Type.String({ minLength: 7, maxLength: 20 }),
});
export type ForgotPasswordBody = Static<typeof ForgotPasswordBodySchema>;

export const ResetPasswordBodySchema = Type.Object({
  phone: Type.String({ minLength: 7, maxLength: 20 }),
  otp: Type.String({ minLength: 6, maxLength: 6 }),
  newPassword: Type.String({ minLength: 6, maxLength: 100 }),
});
export type ResetPasswordBody = Static<typeof ResetPasswordBodySchema>;

export const UserResponseSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  phone: Type.String(),
  isActive: Type.Boolean(),
  isVerified: Type.Boolean(),
  role: Type.String(),
  permissions: Type.Optional(Type.Array(Type.String())),
  createdAt: Type.String(),
});

export const AuthTokenResponseSchema = Type.Object({
  token: Type.String(),
  user: UserResponseSchema,
});

export const GenericMessageResponseSchema = Type.Object({
  message: Type.String(),
});
