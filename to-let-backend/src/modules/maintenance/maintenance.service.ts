import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateMaintenanceBody, UpdateMaintenanceBody, MaintenanceQuery } from './maintenance.schema.js';

export class MaintenanceService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  private formatMaintenance(m: any) {
    return {
      ...m,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt ? m.updatedAt.toISOString() : m.createdAt.toISOString(),
      resolvedAt: m.resolvedAt ? m.resolvedAt.toISOString() : null,
    };
  }

  async getMaintenance(id: string) {
    const mr = await this.prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!mr) { const e: any = new Error('Maintenance request not found'); e.statusCode = 404; throw e; }
    return this.formatMaintenance(mr);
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

  private async resolveAssignedTo(assignedTo: string | null | undefined): Promise<string | null> {
    if (!assignedTo) return null;
    const user = await this.prisma.user.findUnique({ where: { id: assignedTo } });
    return user ? user.id : null;
  }

  private async resolveUnitId(unitId: string | undefined, tenantId: string): Promise<string> {
    if (unitId) {
      const existing = await this.prisma.unit.findUnique({ where: { id: unitId } });
      if (existing) return existing.id;
    }
    const tenancy = await this.prisma.tenancy.findFirst({
      where: { tenantId, isActive: true },
    });
    if (tenancy?.unitId) return tenancy.unitId;
    const anyUnit = await this.prisma.unit.findFirst();
    if (anyUnit) return anyUnit.id;
    const e: any = new Error('No unit found for maintenance request');
    e.statusCode = 400;
    throw e;
  }

  async createMaintenance(data: CreateMaintenanceBody, userId: string, ip?: string) {
    const resolvedTenantId = await this.resolveTenantId(data.tenantId, userId);
    const resolvedUnitId = await this.resolveUnitId(data.unitId, resolvedTenantId);
    const resolvedAssignedTo = await this.resolveAssignedTo(data.assignedTo);
    const mr = await this.prisma.maintenanceRequest.create({
      data: {
        unitId: resolvedUnitId,
        tenantId: resolvedTenantId,
        category: data.category,
        description: data.description,
        status: 'OPEN',
        assignedTo: resolvedAssignedTo,
      },
    });
    await this.cacheService.delByPattern('cache:maintenance:*');
    await this.auditService.logActivity({ userId, action: 'MAINTENANCE_CREATED', resource: 'maintenance', details: { maintenanceId: mr.id, newValues: { unitId: resolvedUnitId, category: data.category, description: data.description } }, ip });
    return this.formatMaintenance(mr);
  }

  async listMaintenance(query: MaintenanceQuery, user?: { sub: string; role?: string }) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:maintenance:' + JSON.stringify({ ...query, page, limit, user: user?.sub });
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
    if (query.unitId) where.unitId = query.unitId;
    if (query.category) where.category = query.category;
    if (query.status) where.status = query.status;
    if (query.assignedTo) where.assignedTo = query.assignedTo;
    const [items, total] = await Promise.all([
      this.prisma.maintenanceRequest.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.maintenanceRequest.count({ where }),
    ]);
    const result = { items: items.map(m => this.formatMaintenance(m)), total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateMaintenance(id: string, data: UpdateMaintenanceBody, userId: string, ip?: string) {
    const existing = await this.prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Maintenance request not found'); e.statusCode = 404; throw e; }
    const resolvedAssignedTo = data.assignedTo !== undefined ? await this.resolveAssignedTo(data.assignedTo) : undefined;
    const updated = await this.prisma.maintenanceRequest.update({
      where: { id },
      data: {
        ...(data.category ? { category: data.category } : {}),
        ...(data.description ? { description: data.description } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(resolvedAssignedTo !== undefined ? { assignedTo: resolvedAssignedTo } : {}),
        ...(data.expense !== undefined ? { expense: data.expense } : {}),
        ...(data.status === 'RESOLVED' ? { resolvedAt: new Date() } : {}),
      },
    });
    await this.cacheService.delByPattern('cache:maintenance:*');
    await this.auditService.logActivity({ userId, action: 'MAINTENANCE_UPDATED', resource: 'maintenance', details: { maintenanceId: id, newValues: data }, ip });
    return this.formatMaintenance(updated);
  }

  async deleteMaintenance(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.maintenanceRequest.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Maintenance request not found'); e.statusCode = 404; throw e; }
    await this.prisma.maintenanceRequest.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:maintenance:*');
    await this.auditService.logActivity({ userId, action: 'MAINTENANCE_DELETED', resource: 'maintenance', details: { maintenanceId: id, oldValues: { category: existing.category, description: existing.description } }, ip });
    return { message: 'Maintenance request deleted successfully' };
  }
}
