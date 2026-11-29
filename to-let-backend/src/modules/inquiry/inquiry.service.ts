import { ObjectId, type Db } from 'mongodb';
import type { PrismaClient } from '@prisma/client';
import type { CreateInquiryBody, SendMessageBody } from './inquiry.schema.js';

export class InquiryService {
  constructor(
    private db: Db,
    private prisma: PrismaClient,
  ) {}

  async createOrContinueInquiry(tenantId: string, data: CreateInquiryBody) {
    const listing = await this.prisma.building.findUnique({
      where: { id: data.listingId },
      include: { owner: { select: { id: true, firstName: true, lastName: true } } },
    });

    if (!listing) {
      const error: any = new Error('Listing not found');
      error.statusCode = 404;
      throw error;
    }

    if (listing.ownerId === tenantId) {
      const error: any = new Error('You cannot inquire about your own listing');
      error.statusCode = 400;
      throw error;
    }

    const tenant = await this.prisma.user.findUnique({
      where: { id: tenantId },
      select: { id: true, firstName: true, lastName: true },
    });

    const threadsCol = this.db.collection('inquiry_threads');
    const messagesCol = this.db.collection('inquiry_messages');

    // Find existing thread between this tenant and landlord for this listing
    let thread = await threadsCol.findOne({
      listingId: data.listingId,
      tenantId,
    });

    const now = new Date();

    if (!thread) {
      const newThread = {
        listingId: listing.id,
        listingTitle: listing.name,
        tenantId,
        ownerId: listing.ownerId,
        lastMessage: data.message,
        createdAt: now,
        updatedAt: now,
      };
      const insertResult = await threadsCol.insertOne(newThread);
      thread = { ...newThread, _id: insertResult.insertedId };
    } else {
      await threadsCol.updateOne(
        { _id: thread._id },
        { $set: { lastMessage: data.message, updatedAt: now } },
      );
    }

    // Insert message
    const tenantName = tenant ? `${tenant.firstName} ${tenant.lastName}`.trim() : 'Tenant';
    const messageDoc = {
      threadId: thread._id.toString(),
      senderId: tenantId,
      senderName: tenantName || 'Tenant',
      senderRole: 'TENANT',
      message: data.message,
      createdAt: now,
    };
    await messagesCol.insertOne(messageDoc);

    return {
      id: thread._id.toString(),
      listingId: thread.listingId,
      listingTitle: thread.listingTitle,
      tenantId: thread.tenantId,
      ownerId: thread.ownerId,
      lastMessage: data.message,
      createdAt: thread.createdAt.toISOString(),
      updatedAt: now.toISOString(),
    };
  }

  async getMyThreads(userId: string) {
    const threadsCol = this.db.collection('inquiry_threads');
    const threads = await threadsCol
      .find({
        $or: [{ tenantId: userId }, { ownerId: userId }],
      })
      .sort({ updatedAt: -1 })
      .toArray();

    return threads.map((t) => ({
      id: t._id.toString(),
      listingId: t.listingId,
      listingTitle: t.listingTitle,
      tenantId: t.tenantId,
      ownerId: t.ownerId,
      lastMessage: t.lastMessage,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }));
  }

  async getThreadMessages(userId: string, threadId: string, isAdmin = false) {
    const threadsCol = this.db.collection('inquiry_threads');
    const messagesCol = this.db.collection('inquiry_messages');

    let objId: ObjectId;
    try {
      objId = new ObjectId(threadId);
    } catch {
      const error: any = new Error('Invalid thread ID');
      error.statusCode = 400;
      throw error;
    }

    const thread = await threadsCol.findOne({ _id: objId });
    if (!thread) {
      const error: any = new Error('Conversation thread not found');
      error.statusCode = 404;
      throw error;
    }

    if (!isAdmin && thread.tenantId !== userId && thread.ownerId !== userId) {
      const error: any = new Error('Access denied to this conversation thread');
      error.statusCode = 403;
      throw error;
    }

    const messages = await messagesCol
      .find({ threadId })
      .sort({ createdAt: 1 })
      .toArray();

    return {
      id: thread._id.toString(),
      listingId: thread.listingId,
      listingTitle: thread.listingTitle,
      tenantId: thread.tenantId,
      ownerId: thread.ownerId,
      createdAt: thread.createdAt.toISOString(),
      updatedAt: thread.updatedAt.toISOString(),
      messages: messages.map((m) => ({
        id: m._id.toString(),
        senderId: m.senderId,
        senderName: m.senderName,
        senderRole: m.senderRole,
        message: m.message,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  }

  async replyToThread(userId: string, threadId: string, data: SendMessageBody) {
    const threadsCol = this.db.collection('inquiry_threads');
    const messagesCol = this.db.collection('inquiry_messages');

    let objId: ObjectId;
    try {
      objId = new ObjectId(threadId);
    } catch {
      const error: any = new Error('Invalid thread ID');
      error.statusCode = 400;
      throw error;
    }

    const thread = await threadsCol.findOne({ _id: objId });
    if (!thread) {
      const error: any = new Error('Conversation thread not found');
      error.statusCode = 404;
      throw error;
    }

    const isTenant = thread.tenantId === userId;
    const isLandlord = thread.ownerId === userId;

    if (!isTenant && !isLandlord) {
      const error: any = new Error('Access denied to this conversation thread');
      error.statusCode = 403;
      throw error;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { firstName: true, lastName: true },
    });

    const now = new Date();
    const senderRole = isLandlord ? 'LANDLORD' : 'TENANT';
    const userName = user ? `${user.firstName} ${user.lastName}`.trim() : '';

    const messageDoc = {
      threadId,
      senderId: userId,
      senderName: userName || senderRole,
      senderRole,
      message: data.message,
      createdAt: now,
    };

    const insertResult = await messagesCol.insertOne(messageDoc);

    await threadsCol.updateOne(
      { _id: objId },
      { $set: { lastMessage: data.message, updatedAt: now } },
    );

    return {
      id: insertResult.insertedId.toString(),
      senderId: userId,
      senderName: messageDoc.senderName,
      senderRole,
      message: data.message,
      createdAt: now.toISOString(),
    };
  }
}
