import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const ADMIN_PASSWORD_FILE = path.join(projectRoot, '.admin-password');
const DEFAULT_ADMIN_PASSWORD = 'admin123'; // Can be changed via environment variable

export class AdminManager {
  private adminPassword: string;

  constructor() {
    this.adminPassword = process.env.ADMIN_PASSWORD || this.loadPassword() || DEFAULT_ADMIN_PASSWORD;
    this.savePassword();
  }

  private loadPassword(): string | null {
    try {
      if (fs.existsSync(ADMIN_PASSWORD_FILE)) {
        return fs.readFileSync(ADMIN_PASSWORD_FILE, 'utf-8').trim();
      }
    } catch (error) {
      console.error('Error loading admin password:', error);
    }
    return null;
  }

  private savePassword(): void {
    try {
      if (!fs.existsSync(ADMIN_PASSWORD_FILE)) {
        fs.writeFileSync(ADMIN_PASSWORD_FILE, this.adminPassword, 'utf-8');
        console.log('Admin password saved to .admin-password file');
      }
    } catch (error) {
      console.error('Error saving admin password:', error);
    }
  }

  async verifyAdmin(password: string): Promise<boolean> {
    return password === this.adminPassword;
  }

  getPassword(): string {
    return this.adminPassword;
  }
}

