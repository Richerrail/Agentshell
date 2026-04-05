import { NextRequest, NextResponse } from 'next/server';
import {
  listDirectory,
  readFile,
  writeFile,
  deletePath,
  createDirectory,
  getFileTree,
  searchFiles,
  getFileInfo,
  renamePath,
} from '@/lib/files';
import { z } from 'zod';

const writeFileSchema = z.object({
  path: z.string().min(1),
  content: z.string(),
});

const createDirSchema = z.object({
  path: z.string().min(1),
});

const renameSchema = z.object({
  oldPath: z.string().min(1),
  newName: z.string().min(1),
});

// GET /api/files
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'list';
    const path = searchParams.get('path') || '';
    const query = searchParams.get('query');
    
    switch (action) {
      case 'list':
        const files = await listDirectory(path);
        return NextResponse.json({ success: true, data: files });
        
      case 'tree':
        const tree = await getFileTree(path);
        return NextResponse.json({ success: true, data: tree });
        
      case 'read':
        const content = await readFile(path);
        return NextResponse.json({ success: true, data: { content, path } });
        
      case 'info':
        const info = await getFileInfo(path);
        return NextResponse.json({ success: true, data: info });
        
      case 'search':
        if (!query) {
          return NextResponse.json(
            { success: false, error: 'Query parameter required for search' },
            { status: 400 }
          );
        }
        const results = await searchFiles(query, path);
        return NextResponse.json({ success: true, data: results });
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('File operation error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST /api/files
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action || 'write';
    
    switch (action) {
      case 'write':
        const writeData = writeFileSchema.parse(body);
        await writeFile(writeData.path, writeData.content);
        return NextResponse.json({ success: true, message: 'File written successfully' });
        
      case 'mkdir':
        const dirData = createDirSchema.parse(body);
        await createDirectory(dirData.path);
        return NextResponse.json({ success: true, message: 'Directory created' });
        
      case 'rename':
        const renameData = renameSchema.parse(body);
        await renamePath(renameData.oldPath, renameData.newName);
        return NextResponse.json({ success: true, message: 'Renamed successfully' });
        
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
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
    console.error('File operation error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// DELETE /api/files
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path');
    
    if (!path) {
      return NextResponse.json(
        { success: false, error: 'Path is required' },
        { status: 400 }
      );
    }
    
    await deletePath(path);
    return NextResponse.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
