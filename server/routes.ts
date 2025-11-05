import { Express, Request, Response } from 'express';
import { Database } from './database';
import { ChatStats } from './types';
import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();

const db = new Database();

export function setupRoutes(app: Express): void {
  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Get chat history
  app.get('/api/messages', async (_req: Request, res: Response) => {
    try {
      const limit = parseInt(_req.query.limit as string) || 50;
      const messages = await db.getRecentMessages(limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  });

  // Get all messages (for export)
  app.get('/api/messages/all', async (_req: Request, res: Response) => {
    try {
      const messages = await db.getAllMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  });

  // Get stats
  app.get('/api/stats', async (_req: Request, res: Response) => {
    try {
      const stats = await db.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Export chat as JSON
  app.get('/api/export/json', async (_req: Request, res: Response) => {
    try {
      const messages = await db.getAllMessages();
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=chat-export.json');
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Failed to export messages' });
    }
  });

  // Export chat as TXT
  app.get('/api/export/txt', async (_req: Request, res: Response) => {
    try {
      const messages = await db.getAllMessages();
      const txtContent = messages
        .map((msg) => {
          const date = new Date(msg.timestamp).toLocaleString();
          const prefix = msg.isSystem ? '[SYSTEM]' : `[${msg.userName}]`;
          return `${date} ${prefix}: ${msg.content}`;
        })
        .join('\n');

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename=chat-export.txt');
      res.send(txtContent);
    } catch (error) {
      res.status(500).json({ error: 'Failed to export messages' });
    }
  });

  // Serve stats dashboard
  app.get('/api/dashboard', async (_req: Request, res: Response) => {
    try {
      const stats = await db.getStats();
      const html = generateDashboardHTML(stats);
      res.send(html);
    } catch (error) {
      res.status(500).json({ error: 'Failed to generate dashboard' });
    }
  });

  // Fallback: serve React app for client-side routing
  app.get('*', (req: Request, res: Response) => {
    const indexPath = path.join(projectRoot, 'client/dist/index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      // In development, redirect to Vite dev server
      const isDevelopment = process.env.NODE_ENV !== 'production';
      if (isDevelopment) {
        const protocol = req.protocol === 'https' ? 'https' : 'http';
        const hostname = req.hostname || req.get('host')?.split(':')[0] || 'localhost';
        const frontendPort = 5173;
        const frontendUrl = hostname === 'localhost' || hostname === '127.0.0.1'
          ? `${protocol}://localhost:${frontendPort}`
          : `${protocol}://${hostname}:${frontendPort}`;
        
        res.status(200).send(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Office Chat - Redirecting...</title>
              <style>
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  min-height: 100vh;
                  margin: 0;
                  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  color: white;
                }
                .container {
                  text-align: center;
                  padding: 40px;
                  background: rgba(255, 255, 255, 0.1);
                  border-radius: 20px;
                  backdrop-filter: blur(10px);
                }
                h1 { margin: 0 0 20px 0; }
                a {
                  display: inline-block;
                  margin-top: 20px;
                  padding: 12px 24px;
                  background: white;
                  color: #667eea;
                  text-decoration: none;
                  border-radius: 8px;
                  font-weight: bold;
                }
                a:hover { opacity: 0.9; }
                .loading {
                  margin-top: 20px;
                  font-size: 14px;
                  opacity: 0.8;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>🚀 Office Chat Server</h1>
                <p>This is the backend server (port 3000).</p>
                <p>Redirecting to frontend...</p>
                <div class="loading">⏳ Please wait...</div>
                <p style="margin-top: 30px;">
                  <a href="${frontendUrl}" id="frontendLink">Click here if not redirected</a>
                </p>
                <p style="margin-top: 20px; font-size: 14px; opacity: 0.8;">
                  API endpoints are available at /api/*<br>
                  Socket.IO server is running on this port
                </p>
              </div>
              <script>
                // Auto-redirect to frontend
                const frontendUrl = "${frontendUrl}";
                setTimeout(() => {
                  window.location.href = frontendUrl;
                }, 1000);
              </script>
            </body>
          </html>
        `);
      } else {
        res.status(404).send('Not found');
      }
    }
  });
}

function generateDashboardHTML(stats: ChatStats): string {
  const uptimeHours = Math.floor(stats.uptime / 3600);
  const uptimeMinutes = Math.floor((stats.uptime % 3600) / 60);
  const uptimeSeconds = Math.floor(stats.uptime % 60);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Office Chat - Stats Dashboard</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .dashboard {
      background: white;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      max-width: 600px;
      width: 100%;
    }
    h1 {
      color: #333;
      margin-bottom: 30px;
      text-align: center;
    }
    .stat {
      display: flex;
      justify-content: space-between;
      padding: 15px 0;
      border-bottom: 1px solid #eee;
    }
    .stat:last-child {
      border-bottom: none;
    }
    .stat-label {
      font-weight: 600;
      color: #666;
    }
    .stat-value {
      color: #333;
      font-size: 1.1em;
    }
    .back-link {
      display: block;
      text-align: center;
      margin-top: 30px;
      color: #667eea;
      text-decoration: none;
    }
    .back-link:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <h1>📊 Chat Statistics</h1>
    <div class="stat">
      <span class="stat-label">Total Messages</span>
      <span class="stat-value">${stats.totalMessages}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Total Users</span>
      <span class="stat-value">${stats.totalUsers}</span>
    </div>
    <div class="stat">
      <span class="stat-label">Server Uptime</span>
      <span class="stat-value">${uptimeHours}h ${uptimeMinutes}m ${uptimeSeconds}s</span>
    </div>
    ${stats.oldestMessage ? `
    <div class="stat">
      <span class="stat-label">Oldest Message</span>
      <span class="stat-value">${new Date(stats.oldestMessage).toLocaleString()}</span>
    </div>
    ` : ''}
    ${stats.newestMessage ? `
    <div class="stat">
      <span class="stat-label">Newest Message</span>
      <span class="stat-value">${new Date(stats.newestMessage).toLocaleString()}</span>
    </div>
    ` : ''}
    <a href="/" class="back-link">← Back to Chat</a>
  </div>
</body>
</html>
  `;
}

