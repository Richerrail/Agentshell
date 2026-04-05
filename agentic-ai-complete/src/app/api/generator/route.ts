import { NextRequest, NextResponse } from 'next/server';
import {
  createGeneratedApp,
  getGeneratedApps,
  getGeneratedApp,
  updateGeneratedApp,
  deleteGeneratedApp,
  generateAppCode,
  PROJECT_TEMPLATES,
} from '@/lib/generator';
import { ProgrammingLanguage } from '@/lib/types';
import { z } from 'zod';

const createAppSchema = z.object({
  name: z.string().min(1),
  language: z.enum(['python', 'javascript', 'typescript', 'go', 'rust', 'java', 'csharp']),
  framework: z.string().optional(),
  description: z.string().optional(),
  prompt: z.string().min(1),
});

// GET /api/generator
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const templates = searchParams.get('templates');
    
    if (templates === 'true') {
      // Return available templates
      const availableTemplates = Object.entries(PROJECT_TEMPLATES).map(([lang, template]) => ({
        language: lang,
        defaultFramework: template.defaultFramework,
        frameworks: template.frameworks,
      }));
      return NextResponse.json({ success: true, data: availableTemplates });
    }
    
    if (id) {
      const app = await getGeneratedApp(id);
      if (!app) {
        return NextResponse.json({ error: 'App not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: app });
    }
    
    const apps = await getGeneratedApps();
    return NextResponse.json({ success: true, data: apps });
  } catch (error) {
    console.error('Error fetching generated apps:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch generated apps' },
      { status: 500 }
    );
  }
}

// POST /api/generator
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createAppSchema.parse(body);
    
    const app = await createGeneratedApp(validatedData);
    
    // Start generation in background
    generateAppCode(app.id).catch((err) => {
      console.error('Generation error:', err);
    });
    
    return NextResponse.json({ success: true, data: app }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Error creating generated app:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create generated app' },
      { status: 500 }
    );
  }
}

// PUT /api/generator
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const regenerate = searchParams.get('regenerate');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'App ID is required' },
        { status: 400 }
      );
    }
    
    if (regenerate === 'true') {
      const app = await generateAppCode(id);
      return NextResponse.json({ success: true, data: app });
    }
    
    const body = await request.json();
    const app = await updateGeneratedApp(id, body);
    
    return NextResponse.json({ success: true, data: app });
  } catch (error) {
    console.error('Error updating generated app:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update generated app' },
      { status: 500 }
    );
  }
}

// DELETE /api/generator
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'App ID is required' },
        { status: 400 }
      );
    }
    
    await deleteGeneratedApp(id);
    return NextResponse.json({ success: true, message: 'Generated app deleted' });
  } catch (error) {
    console.error('Error deleting generated app:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete generated app' },
      { status: 500 }
    );
  }
}
