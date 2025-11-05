import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { Message, ChatStats } from './types';

const projectRoot = process.cwd();

interface DatabaseSchema {
  messages: Message[];
  stats: {
    totalMessages: number;
    createdAt: string;
  };
}

export class Database {
  private db: Low<DatabaseSchema>;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(projectRoot, 'db.json');
    const adapter = new JSONFile<DatabaseSchema>(this.dbPath);
    this.db = new Low(adapter, { messages: [], stats: { totalMessages: 0, createdAt: new Date().toISOString() } });
    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      await this.db.read();
    } catch (error) {
      // If file is corrupted or empty, reset it
      console.log('⚠️  Database file corrupted or empty, resetting...');
      this.db.data = { messages: [], stats: { totalMessages: 0, createdAt: new Date().toISOString() } };
      await this.db.write();
      return;
    }
    
    if (!this.db.data) {
      this.db.data = { messages: [], stats: { totalMessages: 0, createdAt: new Date().toISOString() } };
      await this.db.write();
    }
  }

  async saveMessage(message: Message): Promise<void> {
    try {
      await this.db.read();
    } catch (error) {
      // If read fails, reinitialize
      await this.initialize();
    }
    
    if (!this.db.data) {
      await this.initialize();
    }
    if (!this.db.data) {
      throw new Error('Database initialization failed');
    }
    this.db.data.messages.push(message);
    this.db.data.stats.totalMessages = this.db.data.messages.length;
    await this.db.write();
  }

  async getRecentMessages(limit: number = 50): Promise<Message[]> {
    await this.db.read();
    if (!this.db.data) {
      return [];
    }
    return this.db.data.messages.slice(-limit);
  }

  async getAllMessages(): Promise<Message[]> {
    await this.db.read();
    if (!this.db.data) {
      return [];
    }
    return this.db.data.messages;
  }

  async clearMessages(): Promise<void> {
    await this.db.read();
    if (!this.db.data) {
      await this.initialize();
    }
    if (!this.db.data) {
      throw new Error('Database initialization failed');
    }
    this.db.data.messages = [];
    this.db.data.stats.totalMessages = 0;
    await this.db.write();
  }

  async getStats(): Promise<ChatStats> {
    await this.db.read();
    if (!this.db.data || this.db.data.messages.length === 0) {
      return {
        totalMessages: 0,
        totalUsers: 0,
        uptime: process.uptime(),
      };
    }

    const data = this.db.data;
    const uniqueUsers = new Set(data.messages.map((m) => m.userId));
    const messages = data.messages;
    const oldestMessage = messages[0]?.timestamp;
    const newestMessage = messages[messages.length - 1]?.timestamp;

    return {
      totalMessages: data.stats.totalMessages,
      totalUsers: uniqueUsers.size,
      uptime: process.uptime(),
      oldestMessage,
      newestMessage,
    };
  }

  async deleteOldMessages(daysToKeep: number): Promise<number> {
    await this.db.read();
    if (!this.db.data) {
      return 0;
    }

    const data = this.db.data;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const initialLength = data.messages.length;
    data.messages = data.messages.filter((msg) => {
      const msgDate = new Date(msg.timestamp);
      return msgDate >= cutoffDate;
    });

    data.stats.totalMessages = data.messages.length;
    await this.db.write();

    return initialLength - data.messages.length;
  }

  getDbPath(): string {
    return this.dbPath;
  }
}

