import type { FastifyRequest, FastifyReply } from 'fastify';
import type { InquiryService } from './inquiry.service.js';
import type { CreateInquiryBody, SendMessageBody, ThreadIdParam } from './inquiry.schema.js';

export class InquiryController {
  constructor(private inquiryService: InquiryService) {}

  createOrContinue = async (request: FastifyRequest<{ Body: CreateInquiryBody }>, reply: FastifyReply) => {
    const thread = await this.inquiryService.createOrContinueInquiry(request.user.sub, request.body);
    return reply.status(201).send(thread);
  };

  getMyThreads = async (request: FastifyRequest, reply: FastifyReply) => {
    const threads = await this.inquiryService.getMyThreads(request.user.sub);
    return reply.status(200).send(threads);
  };

  getThreadMessages = async (request: FastifyRequest<{ Params: ThreadIdParam }>, reply: FastifyReply) => {
    const messages = await this.inquiryService.getThreadMessages(request.user.sub, request.params.threadId);
    return reply.status(200).send(messages);
  };

  reply = async (request: FastifyRequest<{ Params: ThreadIdParam; Body: SendMessageBody }>, reply: FastifyReply) => {
    const message = await this.inquiryService.replyToThread(request.user.sub, request.params.threadId, request.body);
    return reply.status(201).send(message);
  };
}
