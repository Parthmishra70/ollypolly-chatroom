import fs from 'fs';
import path from 'path';
import { Database } from './database';

const projectRoot = process.cwd();
const BACKUPS_DIR = path.join(projectRoot, 'backups');

export class BackupManager {
  constructor() {
    this.ensureBackupDirectory();
  }

  private ensureBackupDirectory(): void {
    if (!fs.existsSync(BACKUPS_DIR)) {
      fs.mkdirSync(BACKUPS_DIR, { recursive: true });
    }
  }

  async createBackup(db: Database): Promise<void> {
    try {
      const messages = await db.getAllMessages();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(BACKUPS_DIR, `chat-backup-${timestamp}.json`);

      fs.writeFileSync(backupPath, JSON.stringify(messages, null, 2), 'utf-8');
      console.log(`✅ Backup created: ${backupPath}`);

      // Keep only last 30 backups
      this.cleanOldBackups(30);
    } catch (error) {
      console.error('Error creating backup:', error);
    }
  }

  private cleanOldBackups(maxBackups: number): void {
    try {
      const files = fs
        .readdirSync(BACKUPS_DIR)
        .filter((file) => file.startsWith('chat-backup-') && file.endsWith('.json'))
        .map((file) => ({
          name: file,
          path: path.join(BACKUPS_DIR, file),
          time: fs.statSync(path.join(BACKUPS_DIR, file)).mtime.getTime(),
        }))
        .sort((a, b) => b.time - a.time);

      if (files.length > maxBackups) {
        const filesToDelete = files.slice(maxBackups);
        filesToDelete.forEach((file) => {
          fs.unlinkSync(file.path);
          console.log(`🗑️  Deleted old backup: ${file.name}`);
        });
      }
    } catch (error) {
      console.error('Error cleaning old backups:', error);
    }
  }

  startDailyBackup(db: Database): void {
    // Create backup at midnight every day
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    setTimeout(() => {
      this.createBackup(db);
      // Schedule daily backups
      setInterval(() => {
        this.createBackup(db);
      }, 24 * 60 * 60 * 1000); // 24 hours
    }, msUntilMidnight);

    console.log('🔄 Daily backup scheduled');
  }
}

