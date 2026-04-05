import { NextRequest, NextResponse } from 'next/server';
import { sendDiscordMessage, getConnectorWithToken } from '@/lib/connectors';
import { z } from 'zod';

const sendMessageSchema = z.object({
  channelId: z.string().min(1),
  content: z.string().min(1),
});

// POST /api/connectors/discord/send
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
    
    const result = await sendDiscordMessage(
      connectorId,
      validatedData.channelId,
      validatedData.content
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
    console.error('Error sending Discord message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

// GET /api/connectors/discord/guilds - Get guilds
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
    
    if (!connector || connector.type !== 'discord' || !connector.botToken) {
      return NextResponse.json(
        { success: false, error: 'Invalid connector or missing bot token' },
        { status: 400 }
      );
    }
    
    // Get guilds from Discord
    const response = await fetch('https://discord.com/api/v10/users/@me/guilds', {
      headers: {
        'Authorization': `Bot ${connector.botToken}`,
      },
    });
    
    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch guilds' },
        { status: 400 }
      );
    }
    
    const guilds = await response.json();
    
    return NextResponse.json({ success: true, data: guilds });
  } catch (error) {
    console.error('Error getting Discord guilds:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get guilds' },
      { status: 500 }
    );
  }
}
