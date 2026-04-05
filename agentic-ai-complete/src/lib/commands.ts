// System command execution library
import { exec } from 'child_process';
import { promisify } from 'util';
import { db } from './db';
import path from 'path';

const execAsync = promisify(exec);

// Allowed commands for safety
const ALLOWED_COMMANDS = [
  'ls', 'dir', 'cat', 'head', 'tail', 'echo', 'pwd',
  'npm', 'yarn', 'pnpm', 'bun',
  'git', 'node', 'npx',
  'mkdir', 'touch', 'rm', 'cp', 'mv',
];

// Dangerous patterns
const DANGEROUS_PATTERNS = [
  /rm\s+-rf\s+\//,
  />\s*\/dev\/sd/,
  /mkfs/,
  /dd\s+if=/,
  /:\(\)\{\s*:\|:\s*&\s*\};\s*:/,  // Fork bomb
  /sudo/,
  /chmod\s+777/,
  /chown/,
];

interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

// Validate command for safety
export function validateCommand(command: string): { valid: boolean; reason?: string } {
  // Check for dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(command)) {
      return { valid: false, reason: 'Command contains potentially dangerous operations' };
    }
  }
  
  return { valid: true };
}

// Check if command requires confirmation
export function requiresConfirmation(command: string): boolean {
  const confirmationCommands = ['rm', 'mv', 'rmdir', 'del'];
  const parts = command.trim().split(/\s+/);
  const baseCmd = parts[0];
  
  return confirmationCommands.includes(baseCmd);
}

// Execute a system command
export async function executeCommand(
  command: string,
  options: {
    cwd?: string;
    timeout?: number;
    userId?: string;
    agentId?: string;
    confirmed?: boolean;
  } = {}
): Promise<CommandResult> {
  const { cwd = process.cwd(), timeout = 30000, userId, agentId, confirmed = false } = options;
  
  // Validate command
  const validation = validateCommand(command);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }
  
  // Check if confirmation is required
  if (requiresConfirmation(command) && !confirmed) {
    throw new Error('This command requires confirmation before execution');
  }
  
  // Create command log
  const commandLog = await db.systemCommand.create({
    data: {
      command,
      args: JSON.stringify(options),
      cwd,
      userId,
      agentId,
      confirmed,
    },
  });
  
  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: path.resolve(cwd),
      timeout,
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
    });
    
    // Update command log with success
    await db.systemCommand.update({
      where: { id: commandLog.id },
      data: {
        exitCode: 0,
        stdout,
        stderr,
        executedAt: new Date(),
      },
    });
    
    return {
      stdout,
      stderr,
      exitCode: 0,
    };
  } catch (error: unknown) {
    const execError = error as { stdout?: string; stderr?: string; code?: number };
    
    // Update command log with error
    await db.systemCommand.update({
      where: { id: commandLog.id },
      data: {
        exitCode: execError.code ?? 1,
        stdout: execError.stdout ?? '',
        stderr: execError.stderr ?? String(error),
        executedAt: new Date(),
      },
    });
    
    return {
      stdout: execError.stdout ?? '',
      stderr: execError.stderr ?? String(error),
      exitCode: execError.code ?? 1,
    };
  }
}

// Get command history
export async function getCommandHistory(limit: number = 50): Promise<{
  id: string;
  command: string;
  cwd?: string;
  exitCode?: number;
  confirmed: boolean;
  executedAt?: Date;
  createdAt: Date;
}[]> {
  const commands = await db.systemCommand.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
  
  return commands.map((c) => ({
    id: c.id,
    command: c.command,
    cwd: c.cwd ?? undefined,
    exitCode: c.exitCode ?? undefined,
    confirmed: c.confirmed,
    executedAt: c.executedAt ?? undefined,
    createdAt: c.createdAt,
  }));
}

// Confirm and execute a pending command
export async function confirmAndExecute(commandId: string): Promise<CommandResult> {
  const commandLog = await db.systemCommand.findUnique({
    where: { id: commandId },
  });
  
  if (!commandLog) {
    throw new Error('Command not found');
  }
  
  if (commandLog.executedAt) {
    throw new Error('Command already executed');
  }
  
  // Mark as confirmed
  await db.systemCommand.update({
    where: { id: commandId },
    data: { confirmed: true },
  });
  
  // Parse options
  const options = commandLog.args ? JSON.parse(commandLog.args) : {};
  
  // Execute
  return executeCommand(commandLog.command, {
    ...options,
    cwd: commandLog.cwd ?? undefined,
    confirmed: true,
  });
}
