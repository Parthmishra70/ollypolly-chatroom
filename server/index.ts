import express from 'express';
import { createServer } from 'http';
import { createServer as createHttpsServer } from 'https';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { networkInterfaces } from 'os';
import { ChatServer } from './chat-server';
import { setupRoutes } from './routes';

// Use process.cwd() for paths relative to project root
const projectRoot = process.cwd();

const app = express();

// SSL certificate paths
const certPath = path.join(projectRoot, 'certs', 'server.crt');
const keyPath = path.join(projectRoot, 'certs', 'server.key');

// Check if HTTPS certificates exist
const useHttps = fs.existsSync(certPath) && fs.existsSync(keyPath);

let httpServer;
let io;

if (useHttps) {
  // Use HTTPS
  const options = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
  };
  httpServer = createHttpsServer(options, app);
  console.log('🔒 HTTPS enabled - using SSL certificates');
} else {
  // Use HTTP (fallback)
  httpServer = createServer(app);
  console.log('⚠️  HTTPS not enabled - run ./generate-cert.sh to enable HTTPS');
}

io = new Server(httpServer, {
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
  const protocol = useHttps ? 'https' : 'http';
  console.log('\n🚀 Office Chat Server Started!');
  console.log(`📍 Local:    ${protocol}://localhost:${PORT}`);
  console.log(`🌐 Network:  ${protocol}://${localIP}:${PORT}`);
  if (useHttps) {
    console.log(`\n🔒 HTTPS enabled - Secure connection`);
    console.log(`⚠️  Note: Browser may show certificate warning (this is normal for self-signed certs)`);
  }
  console.log(`\n💡 Share the Network URL with your team!\n`);
});

