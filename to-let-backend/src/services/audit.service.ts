import type { FastifyBaseLogger } from 'fastify';
import type { Db } from 'mongodb';

export interface ActivityLogInput {
  userId?: string;
  action: string;
  resource: string;
  details?: Record<string, unknown>;
  ip?: string;
}

export interface AdminAuditLogInput {
  adminId: string;
  action: string;
  targetResource: string;
  targetId?: string;
  changes?: Record<string, unknown>;
  ip?: string;
}

/**
 * Service to write event and audit records to MongoDB collections.
 * High-performance, non-relational document storage.
 * Note: Pure server logs remain in stdout via Pino; these are business audit trails.
 */
export class AuditService {
  private db: Db;
  private logger: FastifyBaseLogger;

  constructor(db: Db, logger: FastifyBaseLogger) {
    this.db = db;
    this.logger = logger;
  }

  async logActivity(data: ActivityLogInput): Promise<void> {
    try {
      const collection = this.db.collection('activity_logs');
      await collection.insertOne({
        ...data,
        createdAt: new Date(),
      });
    } catch (err) {
      // Never crash main thread on audit log failure
      this.logger.warn({ err }, 'Failed to record activity log in MongoDB');
    }
  }

  async logAdminAudit(data: AdminAuditLogInput): Promise<void> {
    try {
      const collection = this.db.collection('audit_logs');
      await collection.insertOne({
        ...data,
        createdAt: new Date(),
      });
    } catch (err) {
      this.logger.warn({ err }, 'Failed to record admin audit log in MongoDB');
    }
  }

  async queryAuditLogs(filter: { adminId?: string; targetResource?: string; limit?: number; skip?: number }) {
    const collection = this.db.collection('audit_logs');
    const query: Record<string, unknown> = {};

    if (filter.adminId) query.adminId = filter.adminId;
    if (filter.targetResource) query.targetResource = filter.targetResource;

    const limit = filter.limit || 50;
    const skip = filter.skip || 0;

    const [items, total] = await Promise.all([
      collection.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(query),
    ]);

    return { items, total, limit, skip };
  }
}
