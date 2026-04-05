import { NextRequest } from 'next/server';
import { addMessage, getConversation } from '@/lib/conversation';
import { getAgent } from '@/lib/agent';
import { getProviderWithKey } from '@/lib/providers';
import { db } from '@/lib/db';
import ZAI from 'z-ai-web-dev-sdk';
import { z } from 'zod';

const chatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  agentId: z.string().optional(),
  providerId: z.string().optional(),
  modelId: z.string().optional(),
  stream: z.boolean().optional().default(true),
});

// OpenAI-compatible API call for custom providers (OpenRouter, etc.)
async function callCustomProvider({
  baseUrl,
  apiKey,
  model,
  messages,
  temperature,
  maxTokens,
  stream,
  headers: customHeaders,
}: {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature: number;
  maxTokens: number;
  stream: boolean;
  headers?: Record<string, string>;
}) {
  const url = `${baseUrl}/chat/completions`;
  
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
    ...customHeaders,
  };
  
  const body = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream,
  };
  
  const response = await fetch(url, {
    method: 'POST',
    headers: requestHeaders,
    body: JSON.stringify(body),
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }
  
  return response;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = chatSchema.parse(body);
    
    // Get or create conversation
    let conversationId = validatedData.conversationId;
    let agent = null;
    let provider = null;
    let model = null;
    
    if (validatedData.agentId) {
      agent = await getAgent(validatedData.agentId);
    } else {
      agent = await db.agent.findFirst({ where: { isActive: true } });
    }
    
    // Get provider
    if (validatedData.providerId) {
      provider = await getProviderWithKey(validatedData.providerId);
    } else if (agent?.defaultProviderId) {
      provider = await getProviderWithKey(agent.defaultProviderId);
    } else {
      // Use default provider
      const defaultProvider = await db.provider.findFirst({ where: { isActive: true } });
      if (defaultProvider) {
        provider = await getProviderWithKey(defaultProvider.id);
      }
    }
    
    // Get model
    if (validatedData.modelId) {
      model = await db.model.findUnique({ where: { id: validatedData.modelId } });
    } else if (agent?.defaultModelId) {
      model = await db.model.findUnique({ where: { id: agent.defaultModelId } });
    }
    
    // Create conversation if not exists
    if (!conversationId) {
      const conversation = await db.conversation.create({
        data: {
          agentId: agent?.id,
          title: validatedData.message.slice(0, 50),
        },
      });
      conversationId = conversation.id;
    }
    
    // Add user message
    await addMessage(conversationId, {
      role: 'user',
      content: validatedData.message,
    });
    
    // Get conversation history
    const conversation = await getConversation(conversationId);
    const messages = conversation?.messages || [];
    
    // Build messages for AI
    const aiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
    
    // Add system prompt if agent has one
    if (agent?.systemPrompt) {
      aiMessages.push({ role: 'system', content: agent.systemPrompt });
    }
    
    // Add conversation history
    for (const msg of messages) {
      aiMessages.push({
        role: msg.role as 'system' | 'user' | 'assistant',
        content: msg.content,
      });
    }
    
    const temperature = agent?.temperature ?? 0.7;
    const maxTokens = agent?.maxTokens ?? 4096;
    const modelName = model?.name || 'default';
    
    // Check if custom provider (OpenRouter, etc.) - these need direct API calls
    const isCustomProvider = (provider?.type === 'custom' || provider?.type === 'openrouter') 
      && provider?.baseUrl 
      && provider?.apiKey;
    
    // Stream response
    if (validatedData.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            let fullContent = '';
            
            if (isCustomProvider) {
              // Use custom provider API (OpenRouter, etc.)
              const customHeaders = provider.headers || {};
              const response = await callCustomProvider({
                baseUrl: provider.baseUrl!,
                apiKey: provider.apiKey!,
                model: modelName,
                messages: aiMessages,
                temperature,
                maxTokens,
                stream: true,
                headers: customHeaders,
              });
              
              const reader = response.body?.getReader();
              if (!reader) throw new Error('No response body');
              
              const decoder = new TextDecoder();
              
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');
                
                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    const data = line.slice(6).trim();
                    if (data === '[DONE]') continue;
                    
                    try {
                      const parsed = JSON.parse(data);
                      const content = parsed.choices?.[0]?.delta?.content || '';
                      if (content) {
                        fullContent += content;
                        const outData = JSON.stringify({ content, done: false });
                        controller.enqueue(encoder.encode(`data: ${outData}\n\n`));
                      }
                    } catch {
                      // Ignore parse errors
                    }
                  }
                }
              }
            } else {
              // Use z-ai-web-dev-sdk for default providers
              const zai = await ZAI.create();
              
              const completion = await zai.chat.completions.create({
                messages: aiMessages,
                model: modelName,
                temperature,
                max_tokens: maxTokens,
                stream: true,
              });
              
              for await (const chunk of completion) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                  fullContent += content;
                  const data = JSON.stringify({ content, done: false });
                  controller.enqueue(encoder.encode(`data: ${data}\n\n`));
                }
              }
            }
            
            // Save assistant message
            await addMessage(conversationId!, {
              role: 'assistant',
              content: fullContent,
            });
            
            // Send done signal
            const doneData = JSON.stringify({ content: '', done: true, conversationId });
            controller.enqueue(encoder.encode(`data: ${doneData}\n\n`));
            controller.close();
          } catch (error) {
            console.error('Stream error:', error);
            const errorData = JSON.stringify({ error: String(error), done: true });
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
            controller.close();
          }
        },
      });
      
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      // Non-streaming response
      let content = '';
      
      if (isCustomProvider) {
        // Use custom provider API
        const customHeaders = provider.headers || {};
        const response = await callCustomProvider({
          baseUrl: provider.baseUrl!,
          apiKey: provider.apiKey!,
          model: modelName,
          messages: aiMessages,
          temperature,
          maxTokens,
          stream: false,
          headers: customHeaders,
        });
        
        const data = await response.json();
        content = data.choices?.[0]?.message?.content || '';
      } else {
        // Use z-ai-web-dev-sdk
        const zai = await ZAI.create();
        
        const completion = await zai.chat.completions.create({
          messages: aiMessages,
          model: modelName,
          temperature,
          max_tokens: maxTokens,
        });
        
        content = completion.choices[0]?.message?.content || '';
      }
      
      // Save assistant message
      await addMessage(conversationId, {
        role: 'assistant',
        content,
      });
      
      return Response.json({
        success: true,
        data: {
          content,
          conversationId,
          role: 'assistant',
        },
      });
    }
  } catch (error) {
    console.error('Chat error:', error);
    
    if (error instanceof z.ZodError) {
      return Response.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    
    return Response.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
