import { Server, Socket } from 'socket.io';
import { Database } from './database';
import { Message, User, SystemMessage } from './types';
import { AdminManager } from './admin-manager';
import { BackupManager } from './backup-manager';

export class ChatServer {
  private io: Server;
  private db: Database;
  private adminManager: AdminManager;
  private backupManager: BackupManager;
  private users: Map<string, User> = new Map();
  private typingUsers: Map<string, NodeJS.Timeout> = new Map();

  constructor(io: Server) {
    this.io = io;
    this.db = new Database();
    this.adminManager = new AdminManager();
    this.backupManager = new BackupManager();
  }

  initialize(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      // User joins
      socket.on('user:join', async (data: { name: string; adminPassword?: string }) => {
        const { name, adminPassword } = data;
        const trimmedName = name.trim();

        if (!trimmedName || trimmedName.length < 2) {
          socket.emit('error', { message: 'Name must be at least 2 characters' });
          return;
        }

        // Check if name is already taken
        const existingUser = Array.from(this.users.values()).find(
          (u) => u.name.toLowerCase() === trimmedName.toLowerCase()
        );
        if (existingUser) {
          socket.emit('error', { message: 'Name is already taken. Please choose another.' });
          return;
        }

        const isAdmin = adminPassword
          ? await this.adminManager.verifyAdmin(adminPassword)
          : false;

        const user: User = {
          id: socket.id,
          name: trimmedName,
          joinedAt: new Date().toISOString(),
          isAdmin,
        };

        this.users.set(socket.id, user);
        socket.data.user = user;

        // Send chat history (last 50 messages)
        const history = await this.db.getRecentMessages(50);
        socket.emit('chat:history', history);

        // Send current online users
        const onlineUsers = Array.from(this.users.values()).map((u) => ({
          id: u.id,
          name: u.name,
          isAdmin: u.isAdmin,
        }));
        socket.emit('users:list', onlineUsers);

        // Broadcast user joined
        const systemMessage: SystemMessage = {
          id: `system-${Date.now()}`,
          type: 'user_joined',
          content: `${trimmedName} joined the chat`,
          timestamp: new Date().toISOString(),
          userId: socket.id,
          userName: trimmedName,
          isSystem: true,
        };
        await this.db.saveMessage(systemMessage);
        this.io.emit('message:new', systemMessage);
        this.io.emit('users:update', onlineUsers);

        console.log(`User joined: ${trimmedName} (${socket.id})`);
      });

      // Send message
      socket.on('message:send', async (data: { content: string; imageUrl?: string; imageType?: string }) => {
        const user = socket.data.user as User;
        if (!user) {
          socket.emit('error', { message: 'You must join first' });
          return;
        }

        const { content, imageUrl, imageType } = data;
        const trimmedContent = content.trim();

        if (!trimmedContent && !imageUrl) {
          return;
        }

        // Check for admin commands (only if no image)
        if (trimmedContent && trimmedContent.startsWith('/') && !imageUrl) {
          const handled = await this.handleAdminCommand(socket, trimmedContent, user);
          if (handled) return;
        }

        const message: Message = {
          id: `msg-${Date.now()}-${socket.id}`,
          userId: socket.id,
          userName: user.name,
          content: trimmedContent || '📷 Image',
          timestamp: new Date().toISOString(),
          isSystem: false,
          imageUrl,
          imageType,
        };

        await this.db.saveMessage(message);
        this.io.emit('message:new', message);
      });

      // Typing indicator
      socket.on('typing:start', () => {
        const user = socket.data.user as User;
        if (!user) return;

        // Clear existing timeout
        const existingTimeout = this.typingUsers.get(socket.id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }

        socket.broadcast.emit('typing:user', { userName: user.name, userId: socket.id });

        // Auto-stop typing after 3 seconds
        const timeout = setTimeout(() => {
          socket.broadcast.emit('typing:stop', { userId: socket.id });
          this.typingUsers.delete(socket.id);
        }, 3000);

        this.typingUsers.set(socket.id, timeout);
      });

      socket.on('typing:stop', () => {
        const existingTimeout = this.typingUsers.get(socket.id);
        if (existingTimeout) {
          clearTimeout(existingTimeout);
        }
        this.typingUsers.delete(socket.id);
        socket.broadcast.emit('typing:stop', { userId: socket.id });
      });

      // Disconnect
      socket.on('disconnect', async () => {
        const user = socket.data.user as User;
        if (user) {
          this.users.delete(socket.id);
          const onlineUsers = Array.from(this.users.values()).map((u) => ({
            id: u.id,
            name: u.name,
            isAdmin: u.isAdmin,
          }));

          const systemMessage: SystemMessage = {
            id: `system-${Date.now()}`,
            type: 'user_left',
            content: `${user.name} left the chat`,
            timestamp: new Date().toISOString(),
            userId: socket.id,
            userName: user.name,
            isSystem: true,
          };

          await this.db.saveMessage(systemMessage);
          this.io.emit('message:new', systemMessage);
          this.io.emit('users:update', onlineUsers);

          console.log(`User left: ${user.name} (${socket.id})`);
        }

        // Clean up typing indicator
        const timeout = this.typingUsers.get(socket.id);
        if (timeout) {
          clearTimeout(timeout);
          this.typingUsers.delete(socket.id);
        }
      });
    });

    // Start daily backup
    this.backupManager.startDailyBackup(this.db);
  }

  private async handleAdminCommand(
    socket: Socket,
    command: string,
    user: User
  ): Promise<boolean> {
    const [cmd, ...args] = command.split(' ');

    switch (cmd) {
      case '/clear':
        if (!user.isAdmin) {
          socket.emit('error', { message: 'Admin access required' });
          return true;
        }
        await this.db.clearMessages();
        const clearMessage: SystemMessage = {
          id: `system-${Date.now()}`,
          type: 'system',
          content: `${user.name} cleared the chat`,
          timestamp: new Date().toISOString(),
          userId: socket.id,
          userName: user.name,
          isSystem: true,
        };
        await this.db.saveMessage(clearMessage);
        this.io.emit('chat:cleared');
        this.io.emit('message:new', clearMessage);
        return true;

      case '/kick':
        if (!user.isAdmin) {
          socket.emit('error', { message: 'Admin access required' });
          return true;
        }
        const targetName = args.join(' ');
        const targetUser = Array.from(this.users.values()).find(
          (u) => u.name.toLowerCase() === targetName.toLowerCase()
        );
        if (targetUser) {
          const targetSocket = this.io.sockets.sockets.get(targetUser.id);
          if (targetSocket) {
            targetSocket.emit('error', { message: 'You have been kicked by an admin' });
            targetSocket.disconnect();
            const kickMessage: SystemMessage = {
              id: `system-${Date.now()}`,
              type: 'system',
              content: `${targetName} was kicked by ${user.name}`,
              timestamp: new Date().toISOString(),
              userId: socket.id,
              userName: user.name,
              isSystem: true,
            };
            await this.db.saveMessage(kickMessage);
            this.io.emit('message:new', kickMessage);
          }
        }
        return true;

      case '/announce':
        if (!user.isAdmin) {
          socket.emit('error', { message: 'Admin access required' });
          return true;
        }
        const announcement = args.join(' ');
        if (announcement) {
          const announceMessage: SystemMessage = {
            id: `system-${Date.now()}`,
            type: 'announcement',
            content: announcement,
            timestamp: new Date().toISOString(),
            userId: socket.id,
            userName: user.name,
            isSystem: true,
          };
          await this.db.saveMessage(announceMessage);
          this.io.emit('message:new', announceMessage);
        }
        return true;

      default:
        return false;
    }
  }
}

