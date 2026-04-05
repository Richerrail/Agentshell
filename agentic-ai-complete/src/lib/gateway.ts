// Gateway management library
import { db } from './db';
import { GatewayConfig, TransformRule } from './types';
import { revalidatePath } from 'next/cache';

export async function createGateway(data: {
  name: string;
  providerId?: string;
  baseUrl: string;
  rateLimitRpm?: number;
  rateLimitTpm?: number;
  timeout?: number;
  retryAttempts?: number;
  authType?: string;
  authHeader?: string;
  customHeaders?: Record<string, string>;
  requestTransform?: TransformRule[];
  responseTransform?: TransformRule[];
}): Promise<GatewayConfig> {
  const gateway = await db.gateway.create({
    data: {
      name: data.name,
      providerId: data.providerId,
      baseUrl: data.baseUrl,
      rateLimitRpm: data.rateLimitRpm,
      rateLimitTpm: data.rateLimitTpm,
      timeout: data.timeout ?? 30000,
      retryAttempts: data.retryAttempts ?? 3,
      authType: data.authType,
      authHeader: data.authHeader,
      customHeaders: data.customHeaders ? JSON.stringify(data.customHeaders) : null,
      requestTransform: data.requestTransform ? JSON.stringify(data.requestTransform) : null,
      responseTransform: data.responseTransform ? JSON.stringify(data.responseTransform) : null,
    },
  });
  
  revalidatePath('/');
  return gateway as unknown as GatewayConfig;
}

export async function getGateways(): Promise<GatewayConfig[]> {
  const gateways = await db.gateway.findMany({
    orderBy: { createdAt: 'desc' },
  });
  
  return gateways.map((g) => ({
    ...g,
    customHeaders: g.customHeaders ? JSON.parse(g.customHeaders) : undefined,
    requestTransform: g.requestTransform ? JSON.parse(g.requestTransform) : undefined,
    responseTransform: g.responseTransform ? JSON.parse(g.responseTransform) : undefined,
  })) as unknown as GatewayConfig[];
}

export async function getGateway(id: string): Promise<GatewayConfig | null> {
  const gateway = await db.gateway.findUnique({
    where: { id },
  });
  
  if (!gateway) return null;
  
  return {
    ...gateway,
    customHeaders: gateway.customHeaders ? JSON.parse(gateway.customHeaders) : undefined,
    requestTransform: gateway.requestTransform ? JSON.parse(gateway.requestTransform) : undefined,
    responseTransform: gateway.responseTransform ? JSON.parse(gateway.responseTransform) : undefined,
  } as unknown as GatewayConfig;
}

export async function updateGateway(
  id: string,
  data: Partial<{
    name: string;
    providerId: string;
    baseUrl: string;
    isActive: boolean;
    rateLimitRpm: number;
    rateLimitTpm: number;
    timeout: number;
    retryAttempts: number;
    authType: string;
    authHeader: string;
    customHeaders: Record<string, string>;
    requestTransform: TransformRule[];
    responseTransform: TransformRule[];
  }>
): Promise<GatewayConfig> {
  const updateData: Record<string, unknown> = { ...data };
  
  if (data.customHeaders) {
    updateData.customHeaders = JSON.stringify(data.customHeaders);
  }
  if (data.requestTransform) {
    updateData.requestTransform = JSON.stringify(data.requestTransform);
  }
  if (data.responseTransform) {
    updateData.responseTransform = JSON.stringify(data.responseTransform);
  }
  
  const gateway = await db.gateway.update({
    where: { id },
    data: updateData,
  });
  
  revalidatePath('/');
  return {
    ...gateway,
    customHeaders: gateway.customHeaders ? JSON.parse(gateway.customHeaders) : undefined,
    requestTransform: gateway.requestTransform ? JSON.parse(gateway.requestTransform) : undefined,
    responseTransform: gateway.responseTransform ? JSON.parse(gateway.responseTransform) : undefined,
  } as unknown as GatewayConfig;
}

export async function deleteGateway(id: string): Promise<void> {
  await db.gateway.delete({
    where: { id },
  });
  
  revalidatePath('/');
}
