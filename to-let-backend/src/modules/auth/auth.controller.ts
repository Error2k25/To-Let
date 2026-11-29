import type { FastifyRequest, FastifyReply } from 'fastify';
import type { AuthService } from './auth.service.js';
import type {
  RegisterBody,
  VerifyOtpBody,
  ResendOtpBody,
  LoginBody,
  ChangePasswordBody,
  ForgotPasswordBody,
  ResetPasswordBody,
} from './auth.schema.js';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (request: FastifyRequest<{ Body: RegisterBody }>, reply: FastifyReply) => {
    const result = await this.authService.register(request.body, request.ip);
    return reply.status(201).send(result);
  };

  verifyOtp = async (request: FastifyRequest<{ Body: VerifyOtpBody }>, reply: FastifyReply) => {
    const { user, role } = await this.authService.verifyOtp(request.body, request.ip);
    const token = request.server.signAccessToken({
      id: user.id,
      email: user.email,
      role,
    });

    return reply.status(200).send({
      token,
      user,
    });
  };

  resendOtp = async (request: FastifyRequest<{ Body: ResendOtpBody }>, reply: FastifyReply) => {
    const result = await this.authService.resendOtp(request.body);
    return reply.status(200).send(result);
  };

  login = async (request: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) => {
    const { user, role } = await this.authService.login(request.body, request.ip);
    const token = request.server.signAccessToken({
      id: user.id,
      email: user.email,
      role,
    });

    return reply.status(200).send({
      token,
      user,
    });
  };

  me = async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await this.authService.getMe(request.user.sub);
    return reply.status(200).send(user);
  };

  logout = async (request: FastifyRequest, reply: FastifyReply) => {
    if (request.user?.jti) {
      // Instantly revoke the token by storing its jti in Redis
      await request.server.revokeToken(request.user.jti);
    }
    return reply.status(200).send({
      message: 'Successfully logged out and token revoked',
    });
  };

  changePassword = async (request: FastifyRequest<{ Body: ChangePasswordBody }>, reply: FastifyReply) => {
    await this.authService.changePassword(request.user.sub, request.body, request.ip);
    // Invalidate current token so user re-authenticates
    if (request.user?.jti) {
      await request.server.revokeToken(request.user.jti);
    }
    return reply.status(200).send({
      message: 'Password changed successfully. Please log in again.',
    });
  };

  forgotPassword = async (request: FastifyRequest<{ Body: ForgotPasswordBody }>, reply: FastifyReply) => {
    const result = await this.authService.forgotPassword(request.body, request.ip);
    return reply.status(200).send(result);
  };

  resetPassword = async (request: FastifyRequest<{ Body: ResetPasswordBody }>, reply: FastifyReply) => {
    const result = await this.authService.resetPassword(request.body, request.ip);
    return reply.status(200).send(result);
  };
}
