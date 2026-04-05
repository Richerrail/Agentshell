import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Browser automation API using agent-browser skill
// This is a simplified version that returns mock data for demonstration

const browserActionSchema = z.object({
  action: z.enum(['navigate', 'click', 'type', 'screenshot', 'scrape', 'wait', 'execute']),
  url: z.string().url().optional(),
  selector: z.string().optional(),
  value: z.string().optional(),
  timeout: z.number().optional(),
  script: z.string().optional(),
});

interface BrowserSession {
  id: string;
  url: string;
  title: string;
  content?: string;
  screenshot?: string;
  createdAt: Date;
}

// In-memory session storage (for demo purposes)
const sessions = new Map<string, BrowserSession>();

// GET /api/browser
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (sessionId) {
      const session = sessions.get(sessionId);
      if (!session) {
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: session });
    }
    
    // Return all sessions
    const allSessions = Array.from(sessions.values());
    return NextResponse.json({ success: true, data: allSessions });
  } catch (error) {
    console.error('Browser API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get browser state' },
      { status: 500 }
    );
  }
}

// POST /api/browser
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = browserActionSchema.parse(body);
    
    switch (validatedData.action) {
      case 'navigate':
        if (!validatedData.url) {
          return NextResponse.json(
            { success: false, error: 'URL is required for navigate action' },
            { status: 400 }
          );
        }
        
        // Create a new browser session
        const sessionId = crypto.randomUUID();
        const newSession: BrowserSession = {
          id: sessionId,
          url: validatedData.url,
          title: new URL(validatedData.url).hostname,
          createdAt: new Date(),
        };
        
        sessions.set(sessionId, newSession);
        
        return NextResponse.json({
          success: true,
          data: {
            sessionId,
            message: 'Navigated to ' + validatedData.url,
            note: 'In production, this would use a real browser automation tool',
          },
        });
        
      case 'screenshot':
        const ssSessionId = searchParamsFromBody(body, 'sessionId');
        if (!ssSessionId) {
          return NextResponse.json(
            { success: false, error: 'Session ID is required for screenshot action' },
            { status: 400 }
          );
        }
        
        const ssSession = sessions.get(ssSessionId);
        if (!ssSession) {
          return NextResponse.json(
            { success: false, error: 'Session not found' },
            { status: 404 }
          );
        }
        
        // Mock screenshot (in production, this would be a real screenshot)
        ssSession.screenshot = 'data:image/svg+xml;base64,' + Buffer.from(`
          <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
            <rect fill="#1a1a2e" width="1280" height="720"/>
            <text x="640" y="360" text-anchor="middle" fill="#fff" font-size="24">
              Screenshot of ${ssSession.url}
            </text>
            <text x="640" y="400" text-anchor="middle" fill="#888" font-size="14">
              (Demo screenshot - production would show actual page)
            </text>
          </svg>
        `).toString('base64');
        
        return NextResponse.json({
          success: true,
          data: {
            screenshot: ssSession.screenshot,
            message: 'Screenshot captured',
          },
        });
        
      case 'scrape':
        const scrapeSessionId = searchParamsFromBody(body, 'sessionId');
        if (!scrapeSessionId) {
          return NextResponse.json(
            { success: false, error: 'Session ID is required for scrape action' },
            { status: 400 }
          );
        }
        
        const scrapeSession = sessions.get(scrapeSessionId);
        if (!scrapeSession) {
          return NextResponse.json(
            { success: false, error: 'Session not found' },
            { status: 404 }
          );
        }
        
        // Mock content scraping
        scrapeSession.content = `
          <html>
            <head><title>${scrapeSession.title}</title></head>
            <body>
              <h1>Welcome to ${scrapeSession.title}</h1>
              <p>This is scraped content from ${scrapeSession.url}</p>
              <p>(Demo content - production would show actual page content)</p>
            </body>
          </html>
        `;
        
        return NextResponse.json({
          success: true,
          data: {
            content: scrapeSession.content,
            title: scrapeSession.title,
            message: 'Content scraped',
          },
        });
        
      case 'click':
      case 'type':
      case 'wait':
        return NextResponse.json({
          success: true,
          message: `Action '${validatedData.action}' executed`,
          note: 'Demo mode - production would execute actual browser actions',
        });
        
      case 'execute':
        if (!validatedData.script) {
          return NextResponse.json(
            { success: false, error: 'Script is required for execute action' },
            { status: 400 }
          );
        }
        
        return NextResponse.json({
          success: true,
          message: 'Script executed',
          note: 'Demo mode - production would execute actual JavaScript in browser',
        });
        
      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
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
    console.error('Browser action error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to execute browser action' },
      { status: 500 }
    );
  }
}

// DELETE /api/browser
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    
    if (sessionId) {
      sessions.delete(sessionId);
      return NextResponse.json({ success: true, message: 'Session closed' });
    }
    
    // Close all sessions
    sessions.clear();
    return NextResponse.json({ success: true, message: 'All sessions closed' });
  } catch (error) {
    console.error('Browser close error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to close browser session' },
      { status: 500 }
    );
  }
}

function searchParamsFromBody(body: Record<string, unknown>, key: string): string | undefined {
  return body[key] as string | undefined;
}
