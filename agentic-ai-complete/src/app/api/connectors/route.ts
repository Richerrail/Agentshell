import { NextRequest, NextResponse } from 'next/server';
import {
  createConnector,
  getConnectors,
  getConnector,
  updateConnector,
  deleteConnector,
} from '@/lib/connectors';
import { z } from 'zod';

const createConnectorSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['telegram', 'discord', 'slack']),
  config: z.record(z.unknown()).optional(),
  botToken: z.string().optional(),
  guildId: z.string().optional(),
  channelId: z.string().optional(),
  webhookUrl: z.string().url().optional(),
});

// GET /api/connectors
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      const connector = await getConnector(id);
      if (!connector) {
        return NextResponse.json({ error: 'Connector not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: connector });
    }
    
    const connectors = await getConnectors();
    return NextResponse.json({ success: true, data: connectors });
  } catch (error) {
    console.error('Error fetching connectors:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch connectors' },
      { status: 500 }
    );
  }
}

// POST /api/connectors
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createConnectorSchema.parse(body);
    
    const connector = await createConnector(validatedData);
    return NextResponse.json({ success: true, data: connector }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating connector:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create connector' },
      { status: 500 }
    );
  }
}

// PUT /api/connectors
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Connector ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const connector = await updateConnector(id, body);
    
    return NextResponse.json({ success: true, data: connector });
  } catch (error) {
    console.error('Error updating connector:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update connector' },
      { status: 500 }
    );
  }
}

// DELETE /api/connectors
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Connector ID is required' },
        { status: 400 }
      );
    }
    
    await deleteConnector(id);
    return NextResponse.json({ success: true, message: 'Connector deleted' });
  } catch (error) {
    console.error('Error deleting connector:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete connector' },
      { status: 500 }
    );
  }
}
