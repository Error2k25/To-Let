import type { FastifyPluginAsync } from 'fastify';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { UserProfileResponseSchema } from './user.schema.js';

export const userRoutes: FastifyPluginAsync = async (fastify) => {
  const userService = new UserService(fastify.prisma);
  const controller = new UserController(userService);

  // All user routes require authentication
  fastify.addHook('preHandler', fastify.authenticate);

  // GET /api/v1/users/profile
  fastify.get('/profile', {
    schema: {
      tags: ['Users'],
      summary: 'Get current user profile',
      response: {
        200: UserProfileResponseSchema,
      },
    },
    handler: controller.getProfile,
  });

  // PUT /api/v1/users/profile (multipart/form-data for profile photo upload)
  // NOTE: body is intentionally NOT declared as a JSON schema here because the
  // request is multipart/form-data (file + fields), which is parsed manually in
  // the controller via req.parts(). Declaring a JSON body schema causes Fastify
  // to reject multipart requests with 415 Unsupported Media Type.
  fastify.put('/profile', {
    schema: {
      tags: ['Users'],
      summary: 'Update current user profile',
      consumes: ['multipart/form-data'],
      response: {
        200: UserProfileResponseSchema,
      },
    },
    handler: controller.updateProfile,
  });
};
