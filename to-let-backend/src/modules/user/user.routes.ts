import type { FastifyPluginAsync } from 'fastify';
import { UserService } from './user.service.js';
import { UserController } from './user.controller.js';
import { UpdateProfileBodySchema, UserProfileResponseSchema } from './user.schema.js';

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

  // PUT /api/v1/users/profile
  fastify.put('/profile', {
    schema: {
      tags: ['Users'],
      summary: 'Update current user profile',
      body: UpdateProfileBodySchema,
      response: {
        200: UserProfileResponseSchema,
      },
    },
    handler: controller.updateProfile,
  });
};
