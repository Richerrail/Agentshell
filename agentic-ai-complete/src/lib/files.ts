// File system operations library
import fs from 'fs/promises';
import path from 'path';
import { db } from './db';
import { FileNode } from './types';

// Base directory for file operations (for safety)
const BASE_DIR = process.cwd();

// Allowed directories for file operations
const ALLOWED_DIRS = [
  path.join(BASE_DIR, 'generated'),
  path.join(BASE_DIR, 'uploads'),
  path.join(BASE_DIR, 'workspace'),
];

// Ensure allowed directories exist
async function ensureDirs(): Promise<void> {
  for (const dir of ALLOWED_DIRS) {
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch {
      // Directory might already exist
    }
  }
}

// Normalize and validate path
function normalizePath(inputPath: string): string {
  const normalized = path.normalize(path.join(BASE_DIR, inputPath));
  
  // Check if path is within allowed directories
  const isAllowed = ALLOWED_DIRS.some((dir) => normalized.startsWith(dir));
  if (!isAllowed && !normalized.startsWith(BASE_DIR)) {
    throw new Error('Access denied: Path outside allowed directories');
  }
  
  return normalized;
}

// Check if path exists
export async function pathExists(inputPath: string): Promise<boolean> {
  try {
    const normalized = normalizePath(inputPath);
    await fs.access(normalized);
    return true;
  } catch {
    return false;
  }
}

// Read file contents
export async function readFile(inputPath: string): Promise<string> {
  const normalized = normalizePath(inputPath);
  const content = await fs.readFile(normalized, 'utf-8');
  
  // Log access
  await logFileAccess(inputPath, 'read', true);
  
  return content;
}

// Write file contents
export async function writeFile(inputPath: string, content: string): Promise<void> {
  const normalized = normalizePath(inputPath);
  
  // Ensure parent directory exists
  const parentDir = path.dirname(normalized);
  await fs.mkdir(parentDir, { recursive: true });
  
  await fs.writeFile(normalized, content, 'utf-8');
  
  // Log access
  await logFileAccess(inputPath, 'write', true);
}

// Delete file or directory
export async function deletePath(inputPath: string): Promise<void> {
  const normalized = normalizePath(inputPath);
  const exists = await pathExists(inputPath);
  
  if (!exists) {
    throw new Error('Path does not exist');
  }
  
  const stats = await fs.stat(normalized);
  
  if (stats.isDirectory()) {
    await fs.rm(normalized, { recursive: true });
  } else {
    await fs.unlink(normalized);
  }
  
  // Log access
  await logFileAccess(inputPath, 'delete', true);
}

// Create directory
export async function createDirectory(inputPath: string): Promise<void> {
  const normalized = normalizePath(inputPath);
  await fs.mkdir(normalized, { recursive: true });
  
  // Log access
  await logFileAccess(inputPath, 'create', true);
}

// List directory contents
export async function listDirectory(inputPath: string = ''): Promise<FileNode[]> {
  await ensureDirs();
  
  const normalized = inputPath ? normalizePath(inputPath) : BASE_DIR;
  const entries = await fs.readdir(normalized, { withFileTypes: true });
  
  const nodes: FileNode[] = await Promise.all(
    entries
      .filter((entry) => !entry.name.startsWith('.'))
      .map(async (entry) => {
        const entryPath = path.join(normalized, entry.name);
        const relativePath = path.relative(BASE_DIR, entryPath);
        
        const node: FileNode = {
          name: entry.name,
          path: relativePath,
          type: entry.isDirectory() ? 'directory' : 'file',
        };
        
        if (entry.isFile()) {
          const stats = await fs.stat(entryPath);
          node.size = stats.size;
          node.modifiedAt = stats.mtime;
          node.extension = path.extname(entry.name).slice(1);
        }
        
        return node;
      })
  );
  
  return nodes;
}

// Get file tree recursively
export async function getFileTree(inputPath: string = ''): Promise<FileNode[]> {
  const nodes = await listDirectory(inputPath);
  
  for (const node of nodes) {
    if (node.type === 'directory') {
      node.children = await getFileTree(node.path);
    }
  }
  
  return nodes;
}

// Rename file or directory
export async function renamePath(oldPath: string, newName: string): Promise<void> {
  const normalizedOld = normalizePath(oldPath);
  const parentDir = path.dirname(normalizedOld);
  const normalizedNew = path.join(parentDir, newName);
  
  // Validate new path
  normalizePath(path.relative(BASE_DIR, normalizedNew));
  
  await fs.rename(normalizedOld, normalizedNew);
  
  // Log access
  await logFileAccess(oldPath, 'rename', true);
}

// Copy file or directory
export async function copyPath(sourcePath: string, destPath: string): Promise<void> {
  const normalizedSource = normalizePath(sourcePath);
  const normalizedDest = normalizePath(destPath);
  
  const stats = await fs.stat(normalizedSource);
  
  if (stats.isDirectory()) {
    await fs.cp(normalizedSource, normalizedDest, { recursive: true });
  } else {
    await fs.copyFile(normalizedSource, normalizedDest);
  }
  
  // Log access
  await logFileAccess(sourcePath, 'read', true);
  await logFileAccess(destPath, 'write', true);
}

// Move file or directory
export async function movePath(sourcePath: string, destPath: string): Promise<void> {
  await copyPath(sourcePath, destPath);
  await deletePath(sourcePath);
}

// Search files
export async function searchFiles(query: string, inputPath: string = ''): Promise<FileNode[]> {
  const normalized = inputPath ? normalizePath(inputPath) : BASE_DIR;
  const results: FileNode[] = [];
  
  async function search(dir: string): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.name.toLowerCase().includes(query.toLowerCase())) {
        const entryPath = path.join(dir, entry.name);
        const relativePath = path.relative(BASE_DIR, entryPath);
        
        const node: FileNode = {
          name: entry.name,
          path: relativePath,
          type: entry.isDirectory() ? 'directory' : 'file',
        };
        
        if (entry.isFile()) {
          const stats = await fs.stat(entryPath);
          node.size = stats.size;
          node.modifiedAt = stats.mtime;
          node.extension = path.extname(entry.name).slice(1);
        }
        
        results.push(node);
      }
      
      if (entry.isDirectory() && !entry.name.startsWith('.')) {
        await search(path.join(dir, entry.name));
      }
    }
  }
  
  await search(normalized);
  return results;
}

// Log file access to database
async function logFileAccess(
  inputPath: string,
  operation: string,
  success: boolean,
  error?: string
): Promise<void> {
  try {
    await db.fileAccess.create({
      data: {
        path: inputPath,
        operation,
        success,
        error,
      },
    });
  } catch {
    // Ignore logging errors
  }
}

// Get file info
export async function getFileInfo(inputPath: string): Promise<{
  exists: boolean;
  isDirectory: boolean;
  size?: number;
  modifiedAt?: Date;
  createdAt?: Date;
}> {
  const normalized = normalizePath(inputPath);
  
  try {
    const stats = await fs.stat(normalized);
    return {
      exists: true,
      isDirectory: stats.isDirectory(),
      size: stats.size,
      modifiedAt: stats.mtime,
      createdAt: stats.birthtime,
    };
  } catch {
    return { exists: false, isDirectory: false };
  }
}

// Get file access logs
export async function getFileAccessLogs(limit: number = 100): Promise<{
  id: string;
  path: string;
  operation: string;
  success: boolean;
  error?: string;
  createdAt: Date;
}[]> {
  const logs = await db.fileAccess.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
  
  return logs;
}
