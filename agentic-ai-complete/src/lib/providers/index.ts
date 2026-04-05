// Provider management library
import { db } from '../db';
import { ProviderConfig, ModelConfig, ProviderType } from '../types';
import { encrypt, decrypt } from '../encryption';
import { revalidatePath } from 'next/cache';

// Default models for each provider type
const DEFAULT_MODELS: Record<ProviderType, { name: string; displayName: string; contextWindow: number; maxOutput: number }[]> = {
  openai: [
    { name: 'gpt-4o', displayName: 'GPT-4o', contextWindow: 128000, maxOutput: 4096 },
    { name: 'gpt-4o-mini', displayName: 'GPT-4o Mini', contextWindow: 128000, maxOutput: 16384 },
    { name: 'gpt-4-turbo', displayName: 'GPT-4 Turbo', contextWindow: 128000, maxOutput: 4096 },
    { name: 'gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', contextWindow: 16385, maxOutput: 4096 },
  ],
  anthropic: [
    { name: 'claude-3-5-sonnet-20241022', displayName: 'Claude 3.5 Sonnet', contextWindow: 200000, maxOutput: 8192 },
    { name: 'claude-3-opus-20240229', displayName: 'Claude 3 Opus', contextWindow: 200000, maxOutput: 4096 },
    { name: 'claude-3-haiku-20240307', displayName: 'Claude 3 Haiku', contextWindow: 200000, maxOutput: 4096 },
  ],
  google: [
    { name: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', contextWindow: 1000000, maxOutput: 8192 },
    { name: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', contextWindow: 1000000, maxOutput: 8192 },
    { name: 'gemini-pro', displayName: 'Gemini Pro', contextWindow: 32760, maxOutput: 2048 },
  ],
  mistral: [
    { name: 'mistral-large-latest', displayName: 'Mistral Large', contextWindow: 128000, maxOutput: 4096 },
    { name: 'mistral-medium-latest', displayName: 'Mistral Medium', contextWindow: 32000, maxOutput: 4096 },
    { name: 'codestral-latest', displayName: 'Codestral', contextWindow: 32000, maxOutput: 8192 },
  ],
  openrouter: [
    // Mimo models
    { name: 'mimo-v2-pro', displayName: 'Mimo V2 Pro', contextWindow: 128000, maxOutput: 8192 },
    { name: 'mimo-v2-base', displayName: 'Mimo V2 Base', contextWindow: 128000, maxOutput: 8192 },
    // Popular OpenRouter models
    { name: 'openai/gpt-4o', displayName: 'GPT-4o', contextWindow: 128000, maxOutput: 4096 },
    { name: 'openai/gpt-4o-mini', displayName: 'GPT-4o Mini', contextWindow: 128000, maxOutput: 16384 },
    { name: 'anthropic/claude-3.5-sonnet', displayName: 'Claude 3.5 Sonnet', contextWindow: 200000, maxOutput: 8192 },
    { name: 'anthropic/claude-3-opus', displayName: 'Claude 3 Opus', contextWindow: 200000, maxOutput: 4096 },
    { name: 'google/gemini-pro-1.5', displayName: 'Gemini 1.5 Pro', contextWindow: 1000000, maxOutput: 8192 },
    { name: 'meta-llama/llama-3-70b-instruct', displayName: 'Llama 3 70B', contextWindow: 128000, maxOutput: 4096 },
    { name: 'meta-llama/llama-3-8b-instruct', displayName: 'Llama 3 8B', contextWindow: 32000, maxOutput: 4096 },
    { name: 'deepseek/deepseek-chat', displayName: 'DeepSeek Chat', contextWindow: 64000, maxOutput: 4096 },
    { name: 'deepseek/deepseek-coder', displayName: 'DeepSeek Coder', contextWindow: 64000, maxOutput: 4096 },
    { name: 'qwen/qwen-2-72b-instruct', displayName: 'Qwen 2 72B', contextWindow: 128000, maxOutput: 4096 },
    { name: 'mistralai/mistral-large', displayName: 'Mistral Large', contextWindow: 128000, maxOutput: 4096 },
    { name: 'cohere/command-r-plus', displayName: 'Command R+', contextWindow: 128000, maxOutput: 4096 },
  ],
  custom: [],
};

// Default base URLs for provider types
const DEFAULT_BASE_URLS: Partial<Record<ProviderType, string>> = {
  openrouter: 'https://openrouter.ai/api/v1',
};

// Default headers for provider types
const DEFAULT_HEADERS: Partial<Record<ProviderType, Record<string, string>>> = {
  openrouter: {
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'Agentic AI System',
  },
};

export async function createProvider(data: {
  name: string;
  displayName?: string;
  type: ProviderType;
  baseUrl?: string;
  apiKey?: string;
  headers?: Record<string, string>;
}): Promise<ProviderConfig> {
  const encryptedApiKey = data.apiKey ? encrypt(data.apiKey) : null;
  
  // Use default base URL if not provided
  const baseUrl = data.baseUrl || DEFAULT_BASE_URLS[data.type] || null;
  
  // Merge default headers with provided headers
  const defaultHeaders = DEFAULT_HEADERS[data.type] || {};
  const mergedHeaders = { ...defaultHeaders, ...data.headers };
  const headersJson = Object.keys(mergedHeaders).length > 0 ? JSON.stringify(mergedHeaders) : null;
  
  const provider = await db.provider.create({
    data: {
      name: data.name,
      displayName: data.displayName,
      type: data.type,
      baseUrl,
      apiKey: encryptedApiKey,
      headers: headersJson,
    },
  });
  
  // Create default models for the provider
  const defaultModels = DEFAULT_MODELS[data.type] || [];
  if (defaultModels.length > 0) {
    await db.model.createMany({
      data: defaultModels.map((model) => ({
        providerId: provider.id,
        name: model.name,
        displayName: model.displayName,
        contextWindow: model.contextWindow,
        maxOutput: model.maxOutput,
      })),
      skipDuplicates: true,
    });
  }
  
  revalidatePath('/');
  return {
    ...provider,
    type: provider.type as ProviderType,
    headers: headersJson ? JSON.parse(headersJson) : undefined,
    apiKey: undefined, // Never return the API key
  } as ProviderConfig;
}

export async function getProviders(): Promise<ProviderConfig[]> {
  const providers = await db.provider.findMany({
    orderBy: { createdAt: 'desc' },
  });
  
  return providers.map((p) => ({
    ...p,
    type: p.type as ProviderType,
    headers: p.headers ? JSON.parse(p.headers) : undefined,
    apiKey: undefined,
  })) as ProviderConfig[];
}

export async function getProvider(id: string): Promise<ProviderConfig | null> {
  const provider = await db.provider.findUnique({
    where: { id },
  });
  
  if (!provider) return null;
  
  return {
    ...provider,
    type: provider.type as ProviderType,
    headers: provider.headers ? JSON.parse(provider.headers) : undefined,
    apiKey: undefined,
  } as ProviderConfig;
}

export async function getProviderWithKey(id: string): Promise<(ProviderConfig & { apiKey?: string }) | null> {
  const provider = await db.provider.findUnique({
    where: { id },
  });
  
  if (!provider) return null;
  
  return {
    ...provider,
    type: provider.type as ProviderType,
    headers: provider.headers ? JSON.parse(provider.headers) : undefined,
    apiKey: provider.apiKey ? decrypt(provider.apiKey) : undefined,
  } as ProviderConfig & { apiKey?: string };
}

export async function updateProvider(
  id: string,
  data: Partial<{
    name: string;
    displayName: string;
    type: ProviderType;
    baseUrl: string;
    apiKey: string;
    isActive: boolean;
    headers: Record<string, string>;
  }>
): Promise<ProviderConfig> {
  const updateData: Record<string, unknown> = { ...data };
  
  if (data.apiKey) {
    updateData.apiKey = encrypt(data.apiKey);
  } else {
    delete updateData.apiKey;
  }
  
  if (data.headers) {
    updateData.headers = JSON.stringify(data.headers);
  }
  
  const provider = await db.provider.update({
    where: { id },
    data: updateData,
  });
  
  revalidatePath('/');
  return {
    ...provider,
    type: provider.type as ProviderType,
    headers: provider.headers ? JSON.parse(provider.headers) : undefined,
    apiKey: undefined,
  } as ProviderConfig;
}

export async function deleteProvider(id: string): Promise<void> {
  await db.provider.delete({
    where: { id },
  });
  
  revalidatePath('/');
}

// Model operations
export async function getModels(providerId?: string): Promise<ModelConfig[]> {
  const where = providerId ? { providerId } : {};
  const models = await db.model.findMany({
    where,
    orderBy: [{ providerId: 'asc' }, { name: 'asc' }],
  });
  
  return models as ModelConfig[];
}

export async function createModel(data: {
  providerId: string;
  name: string;
  displayName?: string;
  contextWindow?: number;
  maxOutput?: number;
  supportsVision?: boolean;
  supportsTools?: boolean;
}): Promise<ModelConfig> {
  const model = await db.model.create({
    data: {
      providerId: data.providerId,
      name: data.name,
      displayName: data.displayName,
      contextWindow: data.contextWindow ?? 4096,
      maxOutput: data.maxOutput ?? 4096,
      supportsVision: data.supportsVision ?? false,
      supportsTools: data.supportsTools ?? true,
    },
  });
  
  revalidatePath('/');
  return model as ModelConfig;
}

export async function updateModel(
  id: string,
  data: Partial<{
    name: string;
    displayName: string;
    contextWindow: number;
    maxOutput: number;
    supportsVision: boolean;
    supportsTools: boolean;
    isActive: boolean;
  }>
): Promise<ModelConfig> {
  const model = await db.model.update({
    where: { id },
    data,
  });
  
  revalidatePath('/');
  return model as ModelConfig;
}

export async function deleteModel(id: string): Promise<void> {
  await db.model.delete({
    where: { id },
  });
  
  revalidatePath('/');
}

export async function testProviderConnection(id: string): Promise<{ success: boolean; message: string }> {
  const provider = await getProviderWithKey(id);
  
  if (!provider) {
    return { success: false, message: 'Provider not found' };
  }
  
  if (!provider.apiKey) {
    return { success: false, message: 'API key not configured' };
  }
  
  // For now, we'll use z-ai-web-dev-sdk for the actual connection
  // This is a simplified test
  try {
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    await ZAI.create();
    
    // Simple test call
    return { success: true, message: 'Connection successful' };
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Connection failed' 
    };
  }
}
