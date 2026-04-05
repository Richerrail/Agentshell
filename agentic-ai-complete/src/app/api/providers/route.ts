import { NextRequest, NextResponse } from 'next/server';
import {
  createProvider,
  getProviders,
  getProvider,
  updateProvider,
  deleteProvider,
  testProviderConnection,
} from '@/lib/providers';
import { z } from 'zod';

const createProviderSchema = z.object({
  name: z.string().min(1),
  displayName: z.string().optional(),
  type: z.enum(['openai', 'anthropic', 'google', 'mistral', 'openrouter', 'custom']),
  baseUrl: z.string().url().optional().or(z.literal('')),
  apiKey: z.string().optional(),
  headers: z.record(z.string()).optional(),
});

// GET /api/providers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (id) {
      const provider = await getProvider(id);
      if (!provider) {
        return NextResponse.json({ error: 'Provider not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: provider });
    }
    
    const providers = await getProviders();
    return NextResponse.json({ success: true, data: providers });
  } catch (error) {
    console.error('Error fetching providers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch providers' },
      { status: 500 }
    );
  }
}

// POST /api/providers
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createProviderSchema.parse(body);
    
    const provider = await createProvider(validatedData);
    return NextResponse.json({ success: true, data: provider }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating provider:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create provider' },
      { status: 500 }
    );
  }
}

// PUT /api/providers
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Provider ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const provider = await updateProvider(id, body);
    
    return NextResponse.json({ success: true, data: provider });
  } catch (error) {
    console.error('Error updating provider:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update provider' },
      { status: 500 }
    );
  }
}

// DELETE /api/providers
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Provider ID is required' },
        { status: 400 }
      );
    }
    
    await deleteProvider(id);
    return NextResponse.json({ success: true, message: 'Provider deleted' });
  } catch (error) {
    console.error('Error deleting provider:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete provider' },
      { status: 500 }
    );
  }
}

// Test connection endpoint
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Provider ID is required' },
        { status: 400 }
      );
    }
    
    const result = await testProviderConnection(id);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error testing provider:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to test provider connection' },
      { status: 500 }
    );
  }
}
