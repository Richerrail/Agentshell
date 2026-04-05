// Agent management library
import { db } from './db';
import { AgentConfig } from './types';
import { revalidatePath } from 'next/cache';

export async function createAgent(data: {
  name: string;
  description?: string;
  systemPrompt?: string;
  defaultProviderId?: string;
  defaultModelId?: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<AgentConfig> {
  const agent = await db.agent.create({
    data: {
      name: data.name,
      description: data.description,
      systemPrompt: data.systemPrompt,
      defaultProviderId: data.defaultProviderId,
      defaultModelId: data.defaultModelId,
      temperature: data.temperature ?? 0.7,
      maxTokens: data.maxTokens ?? 4096,
    },
  });
  
  revalidatePath('/');
  return agent as AgentConfig;
}

export async function getAgents(): Promise<AgentConfig[]> {
  const agents = await db.agent.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return agents as AgentConfig[];
}

export async function getAgent(id: string): Promise<AgentConfig | null> {
  const agent = await db.agent.findUnique({
    where: { id },
  });
  return agent as AgentConfig | null;
}

export async function updateAgent(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    systemPrompt: string;
    isActive: boolean;
    defaultProviderId: string;
    defaultModelId: string;
    temperature: number;
    maxTokens: number;
  }>
): Promise<AgentConfig> {
  const agent = await db.agent.update({
    where: { id },
    data,
  });
  
  revalidatePath('/');
  return agent as AgentConfig;
}

export async function deleteAgent(id: string): Promise<void> {
  await db.agent.delete({
    where: { id },
  });
  
  revalidatePath('/');
}

export async function getActiveAgent(): Promise<AgentConfig | null> {
  const agent = await db.agent.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });
  return agent as AgentConfig | null;
}
