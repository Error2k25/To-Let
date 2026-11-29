import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateUtilityBillBody, UpdateUtilityBillBody, UtilityBillQuery } from './utility.schema.js';

export class UtilityService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  async getUtilityBill(id: string) {
    const bill = await this.prisma.utilityBill.findUnique({ where: { id } });
    if (!bill) { const e: any = new Error('Utility bill not found'); e.statusCode = 404; throw e; }
    return { ...bill, createdAt: bill.createdAt.toISOString(), updatedAt: bill.updatedAt.toISOString() };
  }

  async createUtilityBill(data: CreateUtilityBillBody, userId: string, ip?: string) {
    const bill = await this.prisma.utilityBill.create({
      data: {
        buildingId: data.buildingId ?? null,
        unitId: data.unitId ?? null,
        type: data.type,
        period: data.period,
        totalAmount: data.totalAmount,
        meterReading: data.meterReading ?? null,
        splitMode: data.splitMode ?? 'EQUAL',
        perTenantAmounts: data.perTenantAmounts ?? null,
        status: 'UNPAID',
      },
    });
    await this.cacheService.delByPattern('cache:utility:*');
    await this.auditService.logActivity({ userId, action: 'UTILITY_BILL_CREATED', resource: 'utility_bill', details: { utilityBillId: bill.id, newValues: { type: data.type, period: data.period, totalAmount: data.totalAmount } }, ip });
    return { ...bill, createdAt: bill.createdAt.toISOString(), updatedAt: bill.updatedAt.toISOString() };
  }

  async listUtilityBills(query: UtilityBillQuery) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:utility:' + JSON.stringify({ ...query, page, limit });
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const where: any = {};
    if (query.buildingId) where.buildingId = query.buildingId;
    if (query.unitId) where.unitId = query.unitId;
    if (query.type) where.type = query.type;
    if (query.period) where.period = query.period;
    if (query.status) where.status = query.status;

    const [items, total] = await Promise.all([
      this.prisma.utilityBill.findMany({ where, skip, take: limit, orderBy: { period: 'desc' } }),
      this.prisma.utilityBill.count({ where }),
    ]);

    const result = { items: items.map(b => ({ ...b, createdAt: b.createdAt.toISOString(), updatedAt: b.updatedAt.toISOString() })), total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateUtilityBill(id: string, data: UpdateUtilityBillBody, userId: string, ip?: string) {
    const existing = await this.prisma.utilityBill.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Utility bill not found'); e.statusCode = 404; throw e; }
    const updated = await this.prisma.utilityBill.update({
      where: { id },
      data: { ...(data.buildingId !== undefined ? { buildingId: data.buildingId } : {}), ...(data.unitId !== undefined ? { unitId: data.unitId } : {}), ...(data.type ? { type: data.type } : {}), ...(data.period ? { period: data.period } : {}), ...(data.totalAmount !== undefined ? { totalAmount: data.totalAmount } : {}), ...(data.meterReading !== undefined ? { meterReading: data.meterReading } : {}), ...(data.splitMode ? { splitMode: data.splitMode } : {}), ...(data.perTenantAmounts !== undefined ? { perTenantAmounts: data.perTenantAmounts } : {}), ...(data.status ? { status: data.status } : {}) } });
    await this.cacheService.delByPattern('cache:utility:*');
    await this.auditService.logActivity({ userId, action: 'UTILITY_BILL_UPDATED', resource: 'utility_bill', details: { utilityBillId: id, newValues: data }, ip });
    return { ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() };
  }

  async deleteUtilityBill(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.utilityBill.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Utility bill not found'); e.statusCode = 404; throw e; }
    await this.prisma.utilityBill.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:utility:*');
    await this.auditService.logActivity({ userId, action: 'UTILITY_BILL_DELETED', resource: 'utility_bill', details: { utilityBillId: id, oldValues: { type: existing.type, period: existing.period, totalAmount: existing.totalAmount } }, ip });
    return { message: 'Utility bill deleted successfully' };
  }

  async recordMeterReading(data: { unitId?: string; type?: string; meterType?: string; reading?: number; currentReading?: number; date?: string }, userId: string) {
    let resolvedUnitId = data.unitId;
    if (!resolvedUnitId || resolvedUnitId === 'current') {
      const anyUnit = await this.prisma.unit.findFirst();
      if (anyUnit) resolvedUnitId = anyUnit.id;
    }
    const type = data.type || data.meterType || 'ELECTRICITY';
    const reading = data.reading !== undefined ? Number(data.reading) : (data.currentReading !== undefined ? Number(data.currentReading) : 0);

    const record = await this.prisma.utilityMeterReading.create({
      data: {
        unitId: resolvedUnitId!,
        type,
        reading,
        date: data.date ? new Date(data.date) : new Date(),
        recordedBy: userId,
      },
      include: {
        unit: { select: { unitNumber: true, building: { select: { name: true } } } },
      },
    });
    return {
      ...record,
      date: record.date.toISOString(),
      createdAt: record.createdAt.toISOString(),
    };
  }

  async listMeterReadings(unitId?: string) {
    const where = unitId ? { unitId } : {};
    const items = await this.prisma.utilityMeterReading.findMany({
      where,
      orderBy: { date: 'desc' },
      include: {
        unit: { select: { unitNumber: true, building: { select: { name: true } } } },
      },
    });
    return {
      items: items.map(r => ({
        ...r,
        date: r.date.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
      total: items.length,
    };
  }
}
