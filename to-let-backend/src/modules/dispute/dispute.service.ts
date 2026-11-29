import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateDisputeBody, UpdateDisputeBody, DisputeQuery } from './dispute.schema.js';

export class DisputeService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  async getDispute(id: string) {
    const dispute = await this.prisma.dispute.findUnique({ where: { id } });
    if (!dispute) { const e: any = new Error('Dispute not found'); e.statusCode = 404; throw e; }
    return { ...dispute, createdAt: dispute.createdAt.toISOString() };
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

  private async resolveUtilityBillId(utilityBillId: string | undefined): Promise<string> {
    if (utilityBillId) {
      const existing = await this.prisma.utilityBill.findUnique({ where: { id: utilityBillId } });
      if (existing) return existing.id;
    }
    const anyBill = await this.prisma.utilityBill.findFirst();
    if (anyBill) return anyBill.id;
    const e: any = new Error('No utility bill found to dispute');
    e.statusCode = 400;
    throw e;
  }

  async createDispute(data: CreateDisputeBody, userId: string, ip?: string) {
    const resolvedTenantId = await this.resolveTenantId(data.tenantId, userId);
    const resolvedBillId = await this.resolveUtilityBillId(data.utilityBillId);
    const dispute = await this.prisma.dispute.create({
      data: {
        utilityBillId: resolvedBillId,
        tenantId: resolvedTenantId,
        reason: data.reason,
        status: 'OPEN',
        resolution: null,
        correctedAmount: null,
      },
    });
    await this.cacheService.delByPattern('cache:dispute:*');
    await this.auditService.logActivity({ userId, action: 'DISPUTE_CREATED', resource: 'dispute', details: { disputeId: dispute.id, newValues: { utilityBillId: resolvedBillId, reason: data.reason } }, ip });
    return { ...dispute, createdAt: dispute.createdAt.toISOString() };
  }

  async listDisputes(query: DisputeQuery, user?: { sub: string; role?: string }) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:dispute:' + JSON.stringify({ ...query, page, limit, user: user?.sub });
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
    if (query.utilityBillId) where.utilityBillId = query.utilityBillId;
    if (query.status) where.status = query.status;
    const [items, total] = await Promise.all([
      this.prisma.dispute.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.dispute.count({ where }),
    ]);
    const result = { items: items.map(d => ({ ...d, createdAt: d.createdAt.toISOString() })), total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateDispute(id: string, data: UpdateDisputeBody, userId: string, ip?: string) {
    const existing = await this.prisma.dispute.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Dispute not found'); e.statusCode = 404; throw e; }
    const updated = await this.prisma.dispute.update({ where: { id }, data: { ...('reason' in data && data.reason ? { reason: data.reason } : {}), ...(data.status ? { status: data.status } : {}), ...(data.resolution !== undefined ? { resolution: data.resolution } : {}), ...(data.correctedAmount !== undefined ? { correctedAmount: data.correctedAmount } : {}) } });
    await this.cacheService.delByPattern('cache:dispute:*');
    await this.auditService.logActivity({ userId, action: 'DISPUTE_UPDATED', resource: 'dispute', details: { disputeId: id, newValues: data }, ip });
    return { ...updated, createdAt: updated.createdAt.toISOString() };
  }

  async deleteDispute(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.dispute.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Dispute not found'); e.statusCode = 404; throw e; }
    await this.prisma.dispute.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:dispute:*');
    await this.auditService.logActivity({ userId, action: 'DISPUTE_DELETED', resource: 'dispute', details: { disputeId: id, oldValues: { reason: existing.reason, status: existing.status } }, ip });
    return { message: 'Dispute deleted successfully' };
  }
}
