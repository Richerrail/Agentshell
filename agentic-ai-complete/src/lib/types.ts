// Type definitions for the Agentic AI System

// Provider Types
export type ProviderType = 'openai' | 'anthropic' | 'google' | 'mistral' | 'openrouter' | 'custom';

export interface ProviderConfig {
  id: string;
  name: string;
  displayName?: string;
  type: ProviderType;
  baseUrl?: string;
  apiKey?: string;
  isActive: boolean;
  headers?: Record<string, string>;
}

export interface ModelConfig {
  id: string;
  providerId: string;
  name: string;
  displayName?: string;
  contextWindow: number;
  maxOutput: number;
  supportsVision: boolean;
  supportsTools: boolean;
  isActive: boolean;
}

// Gateway Types
export interface GatewayConfig {
  id: string;
  name: string;
  providerId?: string;
  baseUrl: string;
  isActive: boolean;
  rateLimitRpm?: number;
  rateLimitTpm?: number;
  timeout: number;
  retryAttempts: number;
  authType?: 'bearer' | 'api_key' | 'custom';
  authHeader?: string;
  customHeaders?: Record<string, string>;
  requestTransform?: TransformRule[];
  responseTransform?: TransformRule[];
}

export interface TransformRule {
  type: 'map' | 'filter' | 'add' | 'remove';
  path: string;
  value?: string;
}

// Agent Types
export interface AgentConfig {
  id: string;
  name: string;
  description?: string;
  systemPrompt?: string;
  isActive: boolean;
  defaultProviderId?: string;
  defaultModelId?: string;
  temperature: number;
  maxTokens: number;
}

// Chat Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens?: number;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface ChatConversation {
  id: string;
  agentId?: string;
  connectorId?: string;
  title?: string;
  metadata?: Record<string, unknown>;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// File System Types
export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modifiedAt?: Date;
  extension?: string;
  children?: FileNode[];
}

export interface FileOperation {
  path: string;
  operation: 'read' | 'write' | 'delete' | 'create' | 'rename';
  content?: string;
  newPath?: string;
}

// Connector Types
export type ConnectorType = 'telegram' | 'discord' | 'slack';

export interface ConnectorConfig {
  id: string;
  name: string;
  type: ConnectorType;
  isActive: boolean;
  config?: Record<string, unknown>;
  botToken?: string;
  guildId?: string;
  channelId?: string;
  webhookUrl?: string;
  lastSyncAt?: Date;
}

// Application Generator Types
export type ProgrammingLanguage = 'python' | 'javascript' | 'typescript' | 'go' | 'rust' | 'java' | 'csharp';

export interface GeneratedAppConfig {
  id: string;
  name: string;
  language: ProgrammingLanguage;
  framework?: string;
  description?: string;
  prompt: string;
  structure?: FileNode[];
  status: 'pending' | 'generating' | 'completed' | 'failed';
  downloadUrl?: string;
}

// System Command Types
export interface SystemCommandConfig {
  id: string;
  command: string;
  args?: string[];
  cwd?: string;
  userId?: string;
  agentId?: string;
  confirmed: boolean;
  executedAt?: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Streaming Types
export interface StreamChunk {
  content: string;
  done: boolean;
  error?: string;
}

// Browser Automation Types
export interface BrowserAction {
  type: 'navigate' | 'click' | 'type' | 'screenshot' | 'scrape' | 'wait';
  selector?: string;
  value?: string;
  timeout?: number;
}

export interface BrowserState {
  url: string;
  title: string;
  screenshot?: string;
  content?: string;
}
