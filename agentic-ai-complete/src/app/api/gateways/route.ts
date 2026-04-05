import { NextRequest, NextResponse } from 'next/server';
import {
  createGateway,
  getGateways,
  getGateway,
  updateGateway,
  deleteGateway,
} from '@/lib/gateway';
import { z } from 'zod';

const createGatewaySchema = z.object({
  name: z.string().min(1),
  providerId: z.string().optional(),
  baseUrl: z.string().url(),
  rateLimitRpm: z.number().min(1).optional(),
  rateLimitTpm: z.number().min(1).optional(),
  timeout: z.number().min(1000).optional(),
  retryAttempts: z.number().min(0).max(10).optional(),
  authType: z.enum(['bearer', 'api_key', 'custom']).optional(),
  authHeader: z.string().optional(),
  customHeaders: z.record(z.string()).optional(),
});

// GET /api/gateways
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      const gateway = await getGateway(id);
      if (!gateway) {
        return NextResponse.json({ error: 'Gateway not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: gateway });
    }
    
    const gateways = await getGateways();
    return NextResponse.json({ success: true, data: gateways });
  } catch (error) {
    console.error('Error fetching gateways:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch gateways' },
      { status: 500 }
    );
  }
}

// POST /api/gateways
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createGatewaySchema.parse(body);
    
    const gateway = await createGateway(validatedData);
    return NextResponse.json({ success: true, data: gateway }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating gateway:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create gateway' },
      { status: 500 }
    );
  }
}

// PUT /api/gateways
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Gateway ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const gateway = await updateGateway(id, body);
    
    return NextResponse.json({ success: true, data: gateway });
  } catch (error) {
    console.error('Error updating gateway:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update gateway' },
      { status: 500 }
    );
  }
}

// DELETE /api/gateways
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Gateway ID is required' },
        { status: 400 }
      );
    }
    
    await deleteGateway(id);
    return NextResponse.json({ success: true, message: 'Gateway deleted' });
  } catch (error) {
    console.error('Error deleting gateway:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete gateway' },
      { status: 500 }
    );
  }
}
