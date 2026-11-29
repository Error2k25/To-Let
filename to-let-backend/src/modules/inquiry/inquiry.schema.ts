import { Type, type Static } from '@sinclair/typebox';

export const InquiryMessageSchema = Type.Object({
  id: Type.String(),
  senderId: Type.String(),
  senderName: Type.String(),
  senderRole: Type.String(),
  message: Type.String(),
  createdAt: Type.String(),
});

export const InquiryThreadSchema = Type.Object({
  id: Type.String(),
  listingId: Type.String(),
  listingTitle: Type.String(),
  tenantId: Type.String(),
  landlordId: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  lastMessage: Type.Optional(Type.String()),
  messages: Type.Optional(Type.Array(InquiryMessageSchema)),
});

export const CreateInquiryBodySchema = Type.Object({
  listingId: Type.String({ minLength: 1 }),
  message: Type.String({ minLength: 1, maxLength: 2000 }),
});
export type CreateInquiryBody = Static<typeof CreateInquiryBodySchema>;

export const SendMessageBodySchema = Type.Object({
  message: Type.String({ minLength: 1, maxLength: 2000 }),
});
export type SendMessageBody = Static<typeof SendMessageBodySchema>;

export const ThreadIdParamSchema = Type.Object({
  threadId: Type.String(),
});
export type ThreadIdParam = Static<typeof ThreadIdParamSchema>;
