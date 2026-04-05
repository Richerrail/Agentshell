import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramMessage, getConnectorWithToken } from '@/lib/connectors';
import { z } from 'zod';

const sendMessageSchema = z.object({
  chatId: z.string().min(1),
  text: z.string().min(1),
});

// POST /api/connectors/telegram/send
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const connectorId = searchParams.get('connectorId');
    
    if (!connectorId) {
      return NextResponse.json(
        { success: false, error: 'Connector ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const validatedData = sendMessageSchema.parse(body);
    
    const result = await sendTelegramMessage(
      connectorId,
      validatedData.chatId,
      validatedData.text
    );
    
    if (result.success) {
      return NextResponse.json({ success: true, message: 'Message sent' });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error sending Telegram message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

// GET /api/connectors/telegram/webhook - Get webhook info
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const connectorId = searchParams.get('connectorId');
    
    if (!connectorId) {
      return NextResponse.json(
        { success: false, error: 'Connector ID is required' },
        { status: 400 }
      );
    }
    
    const connector = await getConnectorWithToken(connectorId);
    
    if (!connector || connector.type !== 'telegram' || !connector.botToken) {
      return NextResponse.json(
        { success: false, error: 'Invalid connector or missing bot token' },
        { status: 400 }
      );
    }
    
    // Get webhook info from Telegram
    const response = await fetch(
      `https://api.telegram.org/bot${connector.botToken}/getWebhookInfo`
    );
    
    const data = await response.json();
    
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error getting Telegram webhook info:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get webhook info' },
      { status: 500 }
    );
  }
}

// PUT /api/connectors/telegram/webhook - Set webhook
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const connectorId = searchParams.get('connectorId');
    
    if (!connectorId) {
      return NextResponse.json(
        { success: false, error: 'Connector ID is required' },
        { status: 400 }
      );
    }
    
    const connector = await getConnectorWithToken(connectorId);
    
    if (!connector || connector.type !== 'telegram' || !connector.botToken) {
      return NextResponse.json(
        { success: false, error: 'Invalid connector or missing bot token' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const { webhookUrl } = body;
    
    // Set webhook
    const response = await fetch(
      `https://api.telegram.org/bot${connector.botToken}/setWebhook`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webhookUrl }),
      }
    );
    
    const data = await response.json();
    
    if (data.ok) {
      return NextResponse.json({ success: true, message: 'Webhook set successfully' });
    } else {
      return NextResponse.json(
        { success: false, error: data.description },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error setting Telegram webhook:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to set webhook' },
      { status: 500 }
    );
  }
}
