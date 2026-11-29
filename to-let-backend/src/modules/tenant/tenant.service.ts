import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateTenantBody, UpdateTenantBody, TenantQuery } from './tenant.schema.js';

export class TenantService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  async createTenant(data: CreateTenantBody, userId: string, ip?: string) {
    const linkedUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    const tenant = await this.prisma.tenant.create({
      data: {
        name: data.name,
        phone: data.phone,
        nid: data.nid || null,
        emergencyContact: data.emergencyContact || null,
        moveInDate: data.moveInDate ? new Date(data.moveInDate) : null,
        deposit: data.deposit ?? 0,
        advanceRent: data.advanceRent ?? 0,
        userId: linkedUser ? linkedUser.id : null,
      },
    });
    return {
      ...tenant,
      moveInDate: tenant.moveInDate?.toISOString() ?? null,
      moveOutDate: tenant.moveOutDate?.toISOString() ?? null,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    };
  }

  async getTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) { const e: any = new Error('Tenant not found'); e.statusCode = 404; throw e; }
    return {
      ...tenant,
      moveInDate: tenant.moveInDate?.toISOString() ?? null,
      moveOutDate: tenant.moveOutDate?.toISOString() ?? null,
      createdAt: tenant.createdAt.toISOString(),
      updatedAt: tenant.updatedAt.toISOString(),
    };
  }

  async listTenants(query: TenantQuery) {
    const page = query.page || 1, limit = query.limit || 50, skip = (page - 1) * limit;
    const where: any = {};
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
      ];
    }
    const [rawItems, total] = await Promise.all([
      this.prisma.tenant.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.tenant.count({ where }),
    ]);
    const items = rawItems.map(t => ({
      ...t,
      moveInDate: t.moveInDate?.toISOString() ?? null,
      moveOutDate: t.moveOutDate?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }));
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  async updateTenant(id: string, data: UpdateTenantBody, userId: string, ip?: string) {
    const existing = await this.prisma.tenant.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Tenant not found'); e.statusCode = 404; throw e; }
    const updated = await this.prisma.tenant.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.phone ? { phone: data.phone } : {}),
        ...(data.nid !== undefined ? { nid: data.nid || null } : {}),
        ...(data.emergencyContact !== undefined ? { emergencyContact: data.emergencyContact || null } : {}),
        ...(data.moveInDate !== undefined ? { moveInDate: data.moveInDate ? new Date(data.moveInDate) : null } : {}),
        ...(data.deposit !== undefined ? { deposit: data.deposit } : {}),
        ...(data.advanceRent !== undefined ? { advanceRent: data.advanceRent } : {}),
      },
    });
    return {
      ...updated,
      moveInDate: updated.moveInDate?.toISOString() ?? null,
      moveOutDate: updated.moveOutDate?.toISOString() ?? null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async deleteTenant(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.tenant.findUnique({ where: { id } });
    if (!existing) {
      const e: any = new Error('Tenant not found');
      e.statusCode = 404;
      throw e;
    }
    await this.prisma.tenant.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:tenant:*');
    await this.auditService.logActivity({
      userId,
      action: 'TENANT_DELETED',
      resource: 'tenant',
      details: { tenantId: id, oldValues: { name: existing.name, phone: existing.phone } },
      ip,
    });
    return { message: 'Tenant deleted successfully' };
  }
}
