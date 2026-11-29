import type { FastifyRequest, FastifyReply } from 'fastify';
import type { UserService } from './user.service.js';
import type { UpdateProfileBody } from './user.schema.js';

export class UserController {
  constructor(private userService: UserService) {}

  getProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    const profile = await this.userService.getProfile(request.user.sub);
    return reply.status(200).send(profile);
  };

  updateProfile = async (request: FastifyRequest<{ Body: UpdateProfileBody }>, reply: FastifyReply) => {
    const profile = await this.userService.updateProfile(request.user.sub, request.body);
    return reply.status(200).send(profile);
  };
}
