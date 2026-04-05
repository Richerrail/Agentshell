// Connector management library
import { db } from '../db';
import { ConnectorConfig, ConnectorType } from '../types';
import { encrypt, decrypt } from '../encryption';
import { revalidatePath } from 'next/cache';

export async function createConnector(data: {
  name: string;
  type: ConnectorType;
  config?: Record<string, unknown>;
  botToken?: string;
  guildId?: string;
  channelId?: string;
  webhookUrl?: string;
}): Promise<ConnectorConfig> {
  const encryptedBotToken = data.botToken ? encrypt(data.botToken) : null;
  
  const connector = await db.connector.create({
    data: {
      name: data.name,
      type: data.type,
      config: data.config ? JSON.stringify(data.config) : null,
      botToken: encryptedBotToken,
      guildId: data.guildId,
      channelId: data.channelId,
      webhookUrl: data.webhookUrl,
    },
  });
  
  revalidatePath('/');
  return {
    ...connector,
    type: connector.type as ConnectorType,
    config: connector.config ? JSON.parse(connector.config) : undefined,
    botToken: undefined, // Never return the bot token
  } as unknown as ConnectorConfig;
}

export async function getConnectors(): Promise<ConnectorConfig[]> {
  const connectors = await db.connector.findMany({
    orderBy: { createdAt: 'desc' },
  });
  
  return connectors.map((c) => ({
    ...c,
    type: c.type as ConnectorType,
    config: c.config ? JSON.parse(c.config) : undefined,
    botToken: undefined,
  })) as unknown as ConnectorConfig[];
}

export async function getConnector(id: string): Promise<ConnectorConfig | null> {
  const connector = await db.connector.findUnique({
    where: { id },
  });
  
  if (!connector) return null;
  
  return {
    ...connector,
    type: connector.type as ConnectorType,
    config: connector.config ? JSON.parse(connector.config) : undefined,
    botToken: undefined,
  } as unknown as ConnectorConfig;
}

export async function getConnectorWithToken(id: string): Promise<(ConnectorConfig & { botToken?: string }) | null> {
  const connector = await db.connector.findUnique({
    where: { id },
  });
  
  if (!connector) return null;
  
  return {
    ...connector,
    type: connector.type as ConnectorType,
    config: connector.config ? JSON.parse(connector.config) : undefined,
    botToken: connector.botToken ? decrypt(connector.botToken) : undefined,
  } as unknown as ConnectorConfig & { botToken?: string };
}

export async function updateConnector(
  id: string,
  data: Partial<{
    name: string;
    type: ConnectorType;
    isActive: boolean;
    config: Record<string, unknown>;
    botToken: string;
    guildId: string;
    channelId: string;
    webhookUrl: string;
  }>
): Promise<ConnectorConfig> {
  const updateData: Record<string, unknown> = { ...data };
  
  if (data.botToken) {
    updateData.botToken = encrypt(data.botToken);
  } else {
    delete updateData.botToken;
  }
  
  if (data.config) {
    updateData.config = JSON.stringify(data.config);
  }
  
  const connector = await db.connector.update({
    where: { id },
    data: updateData,
  });
  
  revalidatePath('/');
  return {
    ...connector,
    type: connector.type as ConnectorType,
    config: connector.config ? JSON.parse(connector.config) : undefined,
    botToken: undefined,
  } as unknown as ConnectorConfig;
}

export async function deleteConnector(id: string): Promise<void> {
  await db.connector.delete({
    where: { id },
  });
  
  revalidatePath('/');
}

export async function updateLastSync(id: string): Promise<void> {
  await db.connector.update({
    where: { id },
    data: { lastSyncAt: new Date() },
  });
}

// Telegram specific functions
export async function sendTelegramMessage(
  connectorId: string,
  chatId: string,
  text: string
): Promise<{ success: boolean; error?: string }> {
  const connector = await getConnectorWithToken(connectorId);
  
  if (!connector || connector.type !== 'telegram' || !connector.botToken) {
    return { success: false, error: 'Invalid connector or missing bot token' };
  }
  
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${connector.botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown',
        }),
      }
    );
    
    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }
    
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// Discord specific functions
export async function sendDiscordMessage(
  connectorId: string,
  channelId: string,
  content: string
): Promise<{ success: boolean; error?: string }> {
  const connector = await getConnectorWithToken(connectorId);
  
  if (!connector || connector.type !== 'discord' || !connector.botToken) {
    return { success: false, error: 'Invalid connector or missing bot token' };
  }
  
  try {
    // Note: This is a simplified version. In production, you'd use discord.js
    const response = await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bot ${connector.botToken}`,
        },
        body: JSON.stringify({ content }),
      }
    );
    
    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }
    
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}
