import type { FastifyPluginAsync } from 'fastify';
import { ExpenseController } from './expense.controller.js';
import { ExpenseService } from './expense.service.js';
import { CacheService } from '../../services/cache.service.js';
import { AuditService } from '../../services/audit.service.js';
import {
  CreateExpenseSchema,
  UpdateExpenseSchema,
  ExpenseIdParamSchema,
  ExpenseQuerySchema,
  ExpenseSchema,
  PaginatedExpenseResponseSchema,
  FinancialSummarySchema,
} from './expense.schema.js';
import { GenericMessageResponseSchema as GenericMsg } from '../auth/auth.schema.js';

export const expenseRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db as any, fastify.log);
  const expenseService = new ExpenseService(fastify.prisma, cacheService, auditService);
  const controller = new ExpenseController(expenseService);

  fastify.post('/', {
    schema: {
      tags: ['Expenses'],
      summary: 'Record new building/maintenance expense',
      body: CreateExpenseSchema,
      response: { 201: ExpenseSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.create,
  });

  fastify.get('/summary', {
    schema: {
      tags: ['Expenses'],
      summary: 'Get financial summary and net income calculations',
      response: { 200: FinancialSummarySchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.getSummary,
  });

  fastify.get('/', {
    schema: {
      tags: ['Expenses'],
      summary: 'List expenses',
      querystring: ExpenseQuerySchema,
      response: { 200: PaginatedExpenseResponseSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });

  fastify.get('/:id', {
    schema: {
      tags: ['Expenses'],
      summary: 'Get single expense details',
      params: ExpenseIdParamSchema,
      response: { 200: ExpenseSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });

  fastify.put('/:id', {
    schema: {
      tags: ['Expenses'],
      summary: 'Update expense record',
      params: ExpenseIdParamSchema,
      body: UpdateExpenseSchema,
      response: { 200: ExpenseSchema },
    },
    preHandler: [fastify.authenticate],
    handler: controller.update,
  });

  fastify.delete('/:id', {
    schema: {
      tags: ['Expenses'],
      summary: 'Delete expense record',
      params: ExpenseIdParamSchema,
      response: { 200: GenericMsg },
    },
    preHandler: [fastify.authenticate],
    handler: controller.delete,
  });
};
