import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreatePaymentBody, UpdatePaymentBody, PaymentQuery } from './payment.schema.js';

export class PaymentService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  async getPayment(id: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) { const e: any = new Error('Payment not found'); e.statusCode = 404; throw e; }
    return { ...payment, createdAt: payment.createdAt.toISOString() };
  }

  private async resolveTenantId(tenantId: string | undefined, userId: string): Promise<string> {
    if (tenantId && tenantId !== 'current') {
      const existing = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
      if (existing) return existing.id;
    }
    let tenant = await this.prisma.tenant.findFirst({ where: { userId } });
    if (!tenant) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      tenant = await this.prisma.tenant.create({
        data: {
          userId,
          name: user ? `${user.firstName} ${user.lastName}`.trim() || user.email : 'Tenant User',
          phone: user?.phone || '+8801700000000',
        },
      });
    }
    return tenant.id;
  }

  async createPayment(data: CreatePaymentBody, userId: string, ip?: string) {
    const resolvedTenantId = await this.resolveTenantId(data.tenantId, userId);
    const payment = await this.prisma.payment.create({
      data: {
        tenantId: resolvedTenantId,
        rentRecordId: data.rentRecordId ?? null,
        utilityBillId: data.utilityBillId ?? null,
        amount: data.amount,
        method: data.method || (data as any).paymentMethod || 'CASH',
        transactionId: data.transactionId ?? null,
        status: 'COMPLETED',
        paidAt: data.paidAt ? new Date(data.paidAt) : new Date(),
      },
    });

    if (data.rentRecordId) {
      const rent = await this.prisma.rentRecord.findUnique({ where: { id: data.rentRecordId } });
      if (rent) {
        const newPaid = (rent.paidAmount || 0) + data.amount;
        const newStatus = newPaid >= rent.amount ? 'PAID' : (newPaid > 0 ? 'PARTIAL' : 'UNPAID');
        await this.prisma.rentRecord.update({
          where: { id: data.rentRecordId },
          data: { paidAmount: newPaid, status: newStatus, paidAt: new Date() },
        });
        await this.cacheService.delByPattern('cache:rent:*');
      }
    }

    if (data.utilityBillId) {
      await this.prisma.utilityBill.update({
        where: { id: data.utilityBillId },
        data: { status: 'PAID' },
      }).catch(() => {});
      await this.cacheService.delByPattern('cache:utility:*');
    }

    // Send payment confirmation notification to tenant if linked
    const tenant = await this.prisma.tenant.findUnique({ where: { id: resolvedTenantId } });
    if (tenant?.userId) {
      await this.prisma.notification.create({
        data: {
          userId: tenant.userId,
          title: 'Payment Confirmed',
          body: `Payment of ৳${data.amount.toLocaleString()} via ${data.method} was successfully recorded.`,
          type: 'PAYMENT_CONFIRMED',
        },
      }).catch(() => {});
      await this.cacheService.delByPattern('cache:notification:*');
    }

    await this.cacheService.delByPattern('cache:payment:*');
    await this.cacheService.delByPattern('cache:finance:*');
    await this.auditService.logActivity({ userId, action: 'PAYMENT_CREATED', resource: 'payment', details: { paymentId: payment.id, newValues: { tenantId: resolvedTenantId, amount: data.amount, method: data.method } }, ip });
    return { ...payment, createdAt: payment.createdAt.toISOString() };
  }

  async listPayments(query: PaymentQuery, user?: { sub: string; role?: string }) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:payment:' + JSON.stringify({ ...query, page, limit, user: user?.sub });
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;
    const where: any = {};
    if (query.tenantId === 'current' || (user?.role === 'TENANT' && !query.tenantId)) {
      if (user?.sub) {
        const tenant = await this.prisma.tenant.findFirst({ where: { userId: user.sub } });
        where.tenantId = tenant ? tenant.id : 'none';
      }
    } else if (query.tenantId) {
      where.tenantId = query.tenantId;
    }
    if (query.method) where.method = query.method;
    if (query.status) where.status = query.status;
    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({ where, skip, take: limit, orderBy: { paidAt: 'desc' } }),
      this.prisma.payment.count({ where }),
    ]);
    const result = { items: items.map(p => ({ ...p, createdAt: p.createdAt.toISOString() })), total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updatePayment(id: string, data: UpdatePaymentBody, userId: string, ip?: string) {
    const existing = await this.prisma.payment.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Payment not found'); e.statusCode = 404; throw e; }
    const updated = await this.prisma.payment.update({ where: { id }, data: { ...(data.amount !== undefined ? { amount: data.amount } : {}), ...(data.method ? { method: data.method } : {}), ...(data.transactionId !== undefined ? { transactionId: data.transactionId } : {}), ...(data.status ? { status: data.status } : {}), ...(data.paidAt ? { paidAt: new Date(data.paidAt) } : {}) } });
    await this.cacheService.delByPattern('cache:payment:*');
    await this.auditService.logActivity({ userId, action: 'PAYMENT_UPDATED', resource: 'payment', details: { paymentId: id, newValues: data }, ip });
    return { ...updated, createdAt: updated.createdAt.toISOString() };
  }

  async deletePayment(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.payment.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Payment not found'); e.statusCode = 404; throw e; }
    await this.prisma.payment.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:payment:*');
    await this.auditService.logActivity({ userId, action: 'PAYMENT_DELETED', resource: 'payment', details: { paymentId: id, oldValues: { amount: existing.amount, method: existing.method } }, ip });
    return { message: 'Payment deleted successfully' };
  }
}
