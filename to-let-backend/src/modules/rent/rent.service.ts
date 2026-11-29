import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateRentRecordBody, UpdateRentRecordBody, RentRecordQuery } from './rent.schema.js';

export class RentService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  private formatRentRecord(r: any) {
    return {
      id: r.id,
      unitId: r.unitId,
      tenantId: r.tenantId,
      month: r.month,
      amount: r.amount,
      status: r.status,
      paidAmount: r.paidAmount,
      dueDate: r.dueDate ? r.dueDate.toISOString() : null,
      paidAt: r.paidAt ? r.paidAt.toISOString() : null,
      receiptUrl: r.receiptUrl ?? null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      unitNumber: r.unit?.unitNumber || null,
      tenantName: r.tenant?.name || null,
    };
  }

  async getRentRecord(id: string) {
    const rentRecord = await this.prisma.rentRecord.findUnique({
      where: { id },
      include: { unit: { select: { unitNumber: true } }, tenant: { select: { name: true } } },
    });
    if (!rentRecord) { const e: any = new Error('Rent record not found'); e.statusCode = 404; throw e; }
    return this.formatRentRecord(rentRecord);
  }

  private async resolveUnitId(unitId: string | undefined, userId: string, rentAmount?: number): Promise<string> {
    const isCustomUnit = !!(unitId && unitId.trim() && unitId !== 'sample-unit-1');

    if (isCustomUnit) {
      const existing = await this.prisma.unit.findUnique({ where: { id: unitId!.trim() } });
      if (existing) return existing.id;

      const byNumber = await this.prisma.unit.findFirst({
        where: { unitNumber: { equals: unitId!.trim(), mode: 'insensitive' } },
      });
      if (byNumber) return byNumber.id;
    }

    if (!isCustomUnit) {
      const landlordUnit = await this.prisma.unit.findFirst({
        where: { building: { ownerId: userId } },
      });
      if (landlordUnit) return landlordUnit.id;

      const anyUnit = await this.prisma.unit.findFirst();
      if (anyUnit) return anyUnit.id;
    }

    // Auto-provision a default Building, Floor, and Unit for this landlord
    let building = await this.prisma.building.findFirst({ where: { ownerId: userId } });
    if (!building) {
      const landlord = await this.prisma.user.findUnique({ where: { id: userId } });
      building = await this.prisma.building.create({
        data: {
          ownerId: userId,
          name: landlord ? `${landlord.firstName}'s Building` : 'Main Building',
          address: 'Road 11, Banani, Dhaka',
          city: 'Dhaka',
          isApproved: true,
          contactPhone: landlord?.phone || '+8801700000000',
        },
      });
    }

    let floor = await this.prisma.floor.findFirst({ where: { buildingId: building.id } });
    if (!floor) {
      floor = await this.prisma.floor.create({
        data: {
          buildingId: building.id,
          name: '1st Floor',
          number: 1,
        },
      });
    }

    const unitNumberName = isCustomUnit ? unitId!.trim() : 'Unit 1A';
    const newUnit = await this.prisma.unit.create({
      data: {
        buildingId: building.id,
        floorId: floor.id,
        unitNumber: unitNumberName,
        category: 'APARTMENT',
        rentAmount: rentAmount || 10000,
        status: 'OCCUPIED',
        sqft: 1200,
      },
    });

    return newUnit.id;
  }

  private async resolveTenantId(tenantId: string | undefined, unitId: string, userId: string): Promise<string> {
    if (tenantId && tenantId !== 'current') {
      const existing = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
      if (existing) return existing.id;
    }
    const tenancy = await this.prisma.tenancy.findFirst({
      where: { unitId, isActive: true },
    });
    if (tenancy?.tenantId) return tenancy.tenantId;

    const existingTenant = await this.prisma.tenant.findFirst({
      where: { user: { role: { name: 'TENANT' } } },
    });
    if (existingTenant) return existingTenant.id;

    const tenantUser = await this.prisma.user.findFirst({
      where: { role: { name: 'TENANT' } },
    });
    const targetUser = tenantUser || (await this.prisma.user.findUnique({ where: { id: userId } }));

    const tenant = await this.prisma.tenant.create({
      data: {
        userId: targetUser?.id,
        name: targetUser ? `${targetUser.firstName} ${targetUser.lastName}`.trim() || targetUser.email : 'Alice Tenant',
        phone: targetUser?.phone || '+1122334455',
      },
    });

    await this.prisma.tenancy.create({
      data: {
        unitId,
        tenantId: tenant.id,
        startDate: new Date(),
        isActive: true,
      },
    });

    return tenant.id;
  }

  async createRentRecord(data: CreateRentRecordBody, userId: string, ip?: string) {
    const resolvedUnitId = await this.resolveUnitId(data.unitId, userId, data.amount);
    const resolvedTenantId = await this.resolveTenantId(data.tenantId, resolvedUnitId, userId);

    const existing = await this.prisma.rentRecord.findFirst({ where: { unitId: resolvedUnitId, month: data.month } });
    if (existing) {
      const updated = await this.prisma.rentRecord.update({
        where: { id: existing.id },
        data: { amount: data.amount, ...(data.dueDate ? { dueDate: new Date(data.dueDate) } : {}) },
        include: { unit: { select: { unitNumber: true } }, tenant: { select: { name: true } } },
      });
      await this.cacheService.delByPattern('cache:rent:*');
      return this.formatRentRecord(updated);
    }

    const rentRecord = await this.prisma.rentRecord.create({
      data: {
        unitId: resolvedUnitId,
        tenantId: resolvedTenantId,
        month: data.month,
        amount: data.amount,
        status: 'UNPAID',
        paidAmount: 0,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      },
      include: { unit: { select: { unitNumber: true } }, tenant: { select: { name: true } } },
    });

    await this.cacheService.delByPattern('cache:rent:*');
    await this.auditService.logActivity({
      userId,
      action: 'RENT_RECORD_CREATED',
      resource: 'rent_record',
      details: { rentRecordId: rentRecord.id, newValues: { unitId: resolvedUnitId, month: data.month, amount: data.amount } },
      ip,
    });

    return this.formatRentRecord(rentRecord);
  }

  async listRentRecords(query: RentRecordQuery, user?: { sub: string; role?: string }) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:rent:' + JSON.stringify({ ...query, page, limit, user: user?.sub });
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
    if (query.month) where.month = query.month;
    if (query.status) where.status = query.status;

    const [items, total] = await Promise.all([
      this.prisma.rentRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { month: 'desc' },
        include: { unit: { select: { unitNumber: true } }, tenant: { select: { name: true } } },
      }),
      this.prisma.rentRecord.count({ where }),
    ]);

    const result = {
      items: items.map(r => this.formatRentRecord(r)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateRentRecord(id: string, data: UpdateRentRecordBody, userId: string, ip?: string) {
    const existing = await this.prisma.rentRecord.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Rent record not found'); e.statusCode = 404; throw e; }

    const newStatus = data.amount === undefined ? existing.status : (data.amount <= 0 ? 'UNPAID' : data.amount >= existing.amount ? 'PAID' : 'PARTIAL');
    const newPaidAmount = data.amount !== undefined ? data.amount : existing.paidAmount;

    const updated = await this.prisma.rentRecord.update({
      where: { id },
      data: {
        ...(data.amount !== undefined ? { amount: data.amount } : {}),
        ...(newPaidAmount !== existing.paidAmount ? { paidAmount: newPaidAmount, status: newStatus } : {}),
        ...(data.dueDate ? { dueDate: new Date(data.dueDate) } : {}),
        ...(newPaidAmount > 0 && !existing.paidAt ? { paidAt: new Date() } : {}),
      },
      include: { unit: { select: { unitNumber: true } }, tenant: { select: { name: true } } },
    });

    await this.cacheService.delByPattern('cache:rent:*');
    await this.auditService.logActivity({ userId, action: 'RENT_RECORD_UPDATED', resource: 'rent_record', details: { rentRecordId: id, newValues: data }, ip });
    return this.formatRentRecord(updated);
  }

  async deleteRentRecord(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.rentRecord.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Rent record not found'); e.statusCode = 404; throw e; }
    await this.prisma.rentRecord.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:rent:*');
    await this.auditService.logActivity({ userId, action: 'RENT_RECORD_DELETED', resource: 'rent_record', details: { rentRecordId: id, oldValues: { unitId: existing.unitId, month: existing.month, amount: existing.amount } }, ip });
    return { message: 'Rent record deleted successfully' };
  }
}
