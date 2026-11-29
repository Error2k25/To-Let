import type { FastifyRequest, FastifyReply } from 'fastify';
import type { ExpenseService } from './expense.service.js';
import type { CreateExpenseBody, UpdateExpenseBody, ExpenseQuery, ExpenseIdParam } from './expense.schema.js';

export class ExpenseController {
  constructor(private expenseService: ExpenseService) {}

  create = async (
    request: FastifyRequest<{ Body: CreateExpenseBody }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub || 'system';
    const expense = await this.expenseService.createExpense(request.body, userId, request.ip);
    return reply.status(201).send(expense);
  };

  list = async (
    request: FastifyRequest<{ Querystring: ExpenseQuery }>,
    reply: FastifyReply
  ) => {
    const expenses = await this.expenseService.listExpenses(request.query);
    return reply.status(200).send(expenses);
  };

  getById = async (
    request: FastifyRequest<{ Params: ExpenseIdParam }>,
    reply: FastifyReply
  ) => {
    const expense = await this.expenseService.getExpense(request.params.id);
    return reply.status(200).send(expense);
  };

  update = async (
    request: FastifyRequest<{ Params: ExpenseIdParam; Body: UpdateExpenseBody }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub || 'system';
    const expense = await this.expenseService.updateExpense(
      request.params.id,
      request.body,
      userId,
      request.ip
    );
    return reply.status(200).send(expense);
  };

  delete = async (
    request: FastifyRequest<{ Params: ExpenseIdParam }>,
    reply: FastifyReply
  ) => {
    const userId = (request.user as any)?.sub || 'system';
    const result = await this.expenseService.deleteExpense(
      request.params.id,
      userId,
      request.ip
    );
    return reply.status(200).send(result);
  };

  getSummary = async (
    request: FastifyRequest<{ Querystring: { buildingId?: string } }>,
    reply: FastifyReply
  ) => {
    const summary = await this.expenseService.getFinancialSummary(request.query.buildingId);
    return reply.status(200).send(summary);
  };
}
