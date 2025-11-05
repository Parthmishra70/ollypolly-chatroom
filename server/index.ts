import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { networkInterfaces } from 'os';
import { ChatServer } from './chat-server';
import { setupRoutes } from './routes';

// Use process.cwd() for paths relative to project root
const projectRoot = process.cwd();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from client build
app.use(express.static(path.join(projectRoot, 'client/dist')));

// API routes
setupRoutes(app);

// Initialize chat server
const chatServer = new ChatServer(io);
chatServer.initialize();

// Get LAN IP
function getLocalIP(): string {
  const nets = networkInterfaces();
  if (!nets) {
    return 'localhost';
  }
  for (const name of Object.keys(nets)) {
    const net = nets[name];
    if (net) {
      for (const iface of net) {
        if (iface && iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  }
  return 'localhost';
}

// Start server
httpServer.listen(PORT, () => {
  const localIP = getLocalIP();
  console.log('\n🚀 Office Chat Server Started!');
  console.log(`📍 Local:    http://localhost:${PORT}`);
  console.log(`🌐 Network:  http://${localIP}:${PORT}`);
  console.log(`\n💡 Share the Network URL with your team!\n`);
});

