import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateExpenseBody, UpdateExpenseBody, ExpenseQuery } from './expense.schema.js';

export class ExpenseService {
  constructor(
    private prisma: PrismaClient,
    private cacheService: CacheService,
    private auditService: AuditService
  ) {}

  async getExpense(id: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
      include: { building: true },
    });
    if (!expense) {
      const e: any = new Error('Expense not found');
      e.statusCode = 404;
      throw e;
    }
    return {
      ...expense,
      date: expense.date.toISOString(),
      createdAt: expense.createdAt.toISOString(),
    };
  }

  async createExpense(data: CreateExpenseBody, userId: string, ip?: string) {
    const expense = await this.prisma.expense.create({
      data: {
        buildingId: data.buildingId,
        category: data.category,
        amount: data.amount,
        date: data.date ? new Date(data.date) : new Date(),
        description: data.description ?? null,
      },
    });

    await this.cacheService.delByPattern('cache:expense:*');
    await this.cacheService.delByPattern('cache:finance:*');
    await this.auditService.logActivity({
      userId,
      action: 'EXPENSE_CREATED',
      resource: 'expense',
      details: {
        expenseId: expense.id,
        buildingId: data.buildingId,
        category: data.category,
        amount: data.amount,
      },
      ip,
    });

    return {
      ...expense,
      date: expense.date.toISOString(),
      createdAt: expense.createdAt.toISOString(),
    };
  }

  async listExpenses(query: ExpenseQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const cacheKey = 'cache:expense:' + JSON.stringify({ ...query, page, limit });
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const where: any = {};
    if (query.buildingId) where.buildingId = query.buildingId;
    if (query.category) where.category = query.category;
    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) where.date.lte = new Date(query.endDate);
    }

    const [items, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      this.prisma.expense.count({ where }),
    ]);

    const result = {
      items: items.map((e) => ({
        ...e,
        date: e.date.toISOString(),
        createdAt: e.createdAt.toISOString(),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };

    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateExpense(id: string, data: UpdateExpenseBody, userId: string, ip?: string) {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      const e: any = new Error('Expense not found');
      e.statusCode = 404;
      throw e;
    }

    const updated = await this.prisma.expense.update({
      where: { id },
      data: {
        ...(data.buildingId ? { buildingId: data.buildingId } : {}),
        ...(data.category ? { category: data.category } : {}),
        ...(data.amount !== undefined ? { amount: data.amount } : {}),
        ...(data.date ? { date: new Date(data.date) } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
      },
    });

    await this.cacheService.delByPattern('cache:expense:*');
    await this.cacheService.delByPattern('cache:finance:*');
    await this.auditService.logActivity({
      userId,
      action: 'EXPENSE_UPDATED',
      resource: 'expense',
      details: { expenseId: id, newValues: data },
      ip,
    });

    return {
      ...updated,
      date: updated.date.toISOString(),
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteExpense(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.expense.findUnique({ where: { id } });
    if (!existing) {
      const e: any = new Error('Expense not found');
      e.statusCode = 404;
      throw e;
    }

    await this.prisma.expense.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:expense:*');
    await this.cacheService.delByPattern('cache:finance:*');
    await this.auditService.logActivity({
      userId,
      action: 'EXPENSE_DELETED',
      resource: 'expense',
      details: { expenseId: id, amount: existing.amount, category: existing.category },
      ip,
    });

    return { message: 'Expense deleted successfully' };
  }

  async getFinancialSummary(buildingId?: string) {
    const cacheKey = `cache:finance:summary:${buildingId || 'all'}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    // 1. Total rent collected & outstanding
    const rentRecords = await this.prisma.rentRecord.findMany({
      where: buildingId ? { unit: { buildingId } } : {},
    });
    const totalRentCollected = rentRecords.reduce((sum, r) => sum + (r.paidAmount || 0), 0);
    const outstandingRent = rentRecords
      .filter((r) => r.status !== 'PAID')
      .reduce((sum, r) => sum + Math.max(0, r.amount - (r.paidAmount || 0)), 0);

    // 2. Total utilities collected & outstanding
    const utilityBills = await this.prisma.utilityBill.findMany({
      where: buildingId ? { buildingId } : {},
    });
    const totalUtilitiesCollected = utilityBills
      .filter((b) => b.status === 'PAID')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const outstandingUtilities = utilityBills
      .filter((b) => b.status !== 'PAID')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    // 3. Expenses
    const expenses = await this.prisma.expense.findMany({
      where: buildingId ? { buildingId } : {},
    });
    const totalDirectExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Maintenance ticket expenses
    const maintenanceTickets = await this.prisma.maintenanceRequest.findMany({
      where: buildingId ? { unit: { buildingId } } : {},
    });
    const maintenanceExpenses = maintenanceTickets.reduce((sum, m) => sum + (m.expense || 0), 0);

    const totalExpenses = totalDirectExpenses + maintenanceExpenses;
    const netIncome = (totalRentCollected + totalUtilitiesCollected) - totalExpenses;

    const expenseBreakdownByCategory: Record<string, number> = {
      MAINTENANCE: maintenanceExpenses,
      UTILITY: 0,
      TAX: 0,
      INSURANCE: 0,
      OTHER: 0,
    };

    for (const exp of expenses) {
      expenseBreakdownByCategory[exp.category] = (expenseBreakdownByCategory[exp.category] || 0) + exp.amount;
    }

    const summary = {
      totalRentCollected,
      totalUtilitiesCollected,
      totalExpenses,
      netIncome,
      outstandingRent,
      outstandingUtilities,
      expenseBreakdownByCategory,
    };

    await this.cacheService.set(cacheKey, summary, 30);
    return summary;
  }
}
