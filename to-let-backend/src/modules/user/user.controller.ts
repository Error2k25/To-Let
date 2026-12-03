import type { FastifyRequest, FastifyReply } from 'fastify';
import type { UserService } from './user.service.js';
import type { UpdateProfileBody } from './user.schema.js';

export class UserController {
  constructor(private userService: UserService) {}

  getProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    const profile = await this.userService.getProfile(request.user.sub);
    return reply.status(200).send(profile);
  };

  updateProfile = async (request: FastifyRequest, reply: FastifyReply) => {
    const parts = request.parts();
    const fields: Record<string, string> = {};
    let profilePhoto: string | undefined;

    for await (const part of parts) {
      if (part.type === 'field') {
        fields[part.fieldname] = part.value as string;
      } else if (part.type === 'file' && part.fieldname === 'profilePhoto') {
        const buf = await part.toBuffer();
        profilePhoto = `data:${part.mimetype};base64,${buf.toString('base64')}`;
      }
    }

    const data: UpdateProfileBody = {
      ...(fields.firstName ? { firstName: fields.firstName } : {}),
      ...(fields.lastName ? { lastName: fields.lastName } : {}),
      ...(fields.phone !== undefined ? { phone: fields.phone } : {}),
      ...(profilePhoto ? { profilePhoto } : {}),
    };

    const profile = await this.userService.updateProfile(request.user.sub, data);
    return reply.status(200).send(profile);
  };
}
