// Conversation management library
import { db } from './db';
import { ChatMessage, ChatConversation } from './types';

export async function createConversation(data: {
  agentId?: string;
  connectorId?: string;
  title?: string;
  metadata?: Record<string, unknown>;
}): Promise<ChatConversation> {
  const conversation = await db.conversation.create({
    data: {
      agentId: data.agentId,
      connectorId: data.connectorId,
      title: data.title,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    },
    include: { messages: true },
  });
  
  return {
    ...conversation,
    metadata: conversation.metadata ? JSON.parse(conversation.metadata) : undefined,
    messages: conversation.messages.map((m) => ({
      ...m,
      role: m.role as 'user' | 'assistant' | 'system',
      metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
    })),
  } as ChatConversation;
}

export async function getConversations(limit: number = 50): Promise<ChatConversation[]> {
  const conversations = await db.conversation.findMany({
    take: limit,
    orderBy: { updatedAt: 'desc' },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  
  return conversations.map((c) => ({
    ...c,
    metadata: c.metadata ? JSON.parse(c.metadata) : undefined,
    messages: c.messages.map((m) => ({
      ...m,
      role: m.role as 'user' | 'assistant' | 'system',
      metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
    })),
  })) as ChatConversation[];
}

export async function getConversation(id: string): Promise<ChatConversation | null> {
  const conversation = await db.conversation.findUnique({
    where: { id },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  
  if (!conversation) return null;
  
  return {
    ...conversation,
    metadata: conversation.metadata ? JSON.parse(conversation.metadata) : undefined,
    messages: conversation.messages.map((m) => ({
      ...m,
      role: m.role as 'user' | 'assistant' | 'system',
      metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
    })),
  } as ChatConversation;
}

export async function addMessage(
  conversationId: string,
  data: {
    role: 'user' | 'assistant' | 'system';
    content: string;
    tokens?: number;
    metadata?: Record<string, unknown>;
  }
): Promise<ChatMessage> {
  const message = await db.message.create({
    data: {
      conversationId,
      role: data.role,
      content: data.content,
      tokens: data.tokens,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    },
  });
  
  // Update conversation's updatedAt
  await db.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });
  
  return {
    ...message,
    role: message.role as 'user' | 'assistant' | 'system',
    metadata: message.metadata ? JSON.parse(message.metadata) : undefined,
  } as ChatMessage;
}

export async function deleteConversation(id: string): Promise<void> {
  // Messages will be cascade deleted
  await db.conversation.delete({
    where: { id },
  });
}

export async function getConversationMessages(id: string): Promise<ChatMessage[]> {
  const messages = await db.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: 'asc' },
  });
  
  return messages.map((m) => ({
    ...m,
    role: m.role as 'user' | 'assistant' | 'system',
    metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
  })) as ChatMessage[];
}

export async function updateConversationTitle(id: string, title: string): Promise<void> {
  await db.conversation.update({
    where: { id },
    data: { title },
  });
}
