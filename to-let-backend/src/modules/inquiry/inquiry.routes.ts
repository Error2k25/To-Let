import type { FastifyPluginAsync } from 'fastify';
import { InquiryService } from './inquiry.service.js';
import { InquiryController } from './inquiry.controller.js';
import {
  CreateInquiryBodySchema,
  SendMessageBodySchema,
  ThreadIdParamSchema,
  InquiryThreadSchema,
  InquiryMessageSchema,
} from './inquiry.schema.js';
import { Type } from '@sinclair/typebox';

export const inquiryRoutes: FastifyPluginAsync = async (fastify) => {
  const inquiryService = new InquiryService(fastify.mongo.db!, fastify.prisma);
  const controller = new InquiryController(inquiryService);

  // All inquiry routes require authentication
  fastify.addHook('preHandler', fastify.authenticate);

  // POST /api/v1/inquiries (Send initial inquiry about a listing)
  fastify.post('/', {
    schema: {
      tags: ['Inquiries'],
      summary: 'Send an inquiry or start a conversation about a listing (stored in MongoDB)',
      body: CreateInquiryBodySchema,
      response: {
        201: InquiryThreadSchema,
      },
    },
    preHandler: [fastify.requirePermissions(['inquiry:create'])],
    handler: controller.createOrContinue,
  });

  // GET /api/v1/inquiries/my-threads (List all conversation threads)
  fastify.get('/my-threads', {
    schema: {
      tags: ['Inquiries'],
      summary: 'List user conversation threads (stored in MongoDB)',
      response: {
        200: Type.Array(InquiryThreadSchema),
      },
    },
    preHandler: [fastify.requirePermissions(['inquiry:read'])],
    handler: controller.getMyThreads,
  });

  // GET /api/v1/inquiries/thread/:threadId (Get messages in a conversation)
  fastify.get('/thread/:threadId', {
    schema: {
      tags: ['Inquiries'],
      summary: 'Get all messages in an inquiry thread',
      params: ThreadIdParamSchema,
      response: {
        200: InquiryThreadSchema,
      },
    },
    preHandler: [fastify.requirePermissions(['inquiry:read'])],
    handler: controller.getThreadMessages,
  });

  // POST /api/v1/inquiries/thread/:threadId/messages (Reply to thread)
  fastify.post('/thread/:threadId/messages', {
    schema: {
      tags: ['Inquiries'],
      summary: 'Reply to an inquiry thread',
      params: ThreadIdParamSchema,
      body: SendMessageBodySchema,
      response: {
        201: InquiryMessageSchema,
      },
    },
    preHandler: [fastify.requirePermissions(['inquiry:create'])],
    handler: controller.reply,
  });
};
