export interface User {
  id: string;
  name: string;
  joinedAt: string;
  isAdmin: boolean;
}

export interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
  isSystem: boolean;
  imageUrl?: string; // Base64 encoded image or URL
  imageType?: string; // MIME type (e.g., 'image/png', 'image/jpeg')
}

export interface SystemMessage extends Message {
  type: 'user_joined' | 'user_left' | 'system' | 'announcement';
}

export interface OnlineUser {
  id: string;
  name: string;
  isAdmin: boolean;
}

export interface ChatStats {
  totalMessages: number;
  totalUsers: number;
  uptime: number;
  oldestMessage?: string;
  newestMessage?: string;
}

