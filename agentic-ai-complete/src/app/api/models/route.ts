import { NextRequest, NextResponse } from 'next/server';
import { getModels, createModel, updateModel, deleteModel } from '@/lib/providers';
import { z } from 'zod';

const createModelSchema = z.object({
  providerId: z.string().min(1),
  name: z.string().min(1),
  displayName: z.string().optional(),
  contextWindow: z.number().min(1).optional(),
  maxOutput: z.number().min(1).optional(),
  supportsVision: z.boolean().optional(),
  supportsTools: z.boolean().optional(),
});

// GET /api/models
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('providerId');
    
    const models = await getModels(providerId || undefined);
    return NextResponse.json({ success: true, data: models });
  } catch (error) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch models' },
      { status: 500 }
    );
  }
}

// POST /api/models
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createModelSchema.parse(body);
    
    const model = await createModel(validatedData);
    return NextResponse.json({ success: true, data: model }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create model' },
      { status: 500 }
    );
  }
}

// PUT /api/models
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Model ID is required' },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    const model = await updateModel(id, body);
    
    return NextResponse.json({ success: true, data: model });
  } catch (error) {
    console.error('Error updating model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update model' },
      { status: 500 }
    );
  }
}

// DELETE /api/models
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Model ID is required' },
        { status: 400 }
      );
    }
    
    await deleteModel(id);
    return NextResponse.json({ success: true, message: 'Model deleted' });
  } catch (error) {
    console.error('Error deleting model:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete model' },
      { status: 500 }
    );
  }
}
