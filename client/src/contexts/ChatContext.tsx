import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message, User, OnlineUser, TypingUser } from '../types';
import { useNotification } from '../hooks/useNotification';

interface ChatContextType {
  socket: Socket | null;
  user: User | null;
  messages: Message[];
  onlineUsers: OnlineUser[];
  typingUsers: TypingUser[];
  isConnected: boolean;
  sendMessage: (content: string, imageUrl?: string, imageType?: string) => void;
  startTyping: () => void;
  stopTyping: () => void;
  exportChat: (format: 'json' | 'txt') => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Auto-detect Socket.IO server URL based on current hostname
// Works both locally (localhost:3000) and on network (192.168.x.x:3000)
// Supports both HTTP and HTTPS
const getSocketURL = (): string => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol === 'https:' ? 'https' : 'http';
    // Use same hostname and protocol but port 3000 for backend
    return `${protocol}://${hostname}:3000`;
  }
  return 'http://localhost:3000';
};

const SOCKET_URL = getSocketURL();

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const userRef = useRef<User | null>(null);
  const { showNotification } = useNotification();

  // Keep userRef in sync with user state
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('error', (error: { message: string }) => {
      showNotification(error.message, 'error');
    });

    newSocket.on('chat:history', (history: Message[]) => {
      setMessages(history);
    });

    newSocket.on('message:new', (message: Message) => {
      setMessages((prev) => [...prev, message]);
      
      // Show notification for new messages from other users
      const currentUser = userRef.current;
      if (currentUser && message.userId !== newSocket.id && !message.isSystem) {
        const truncatedContent = message.content.length > 50 
          ? message.content.substring(0, 50) + '...' 
          : message.content;
        showNotification(`${message.userName}: ${truncatedContent}`, 'info');
      }
    });

    newSocket.on('chat:cleared', () => {
      setMessages([]);
      showNotification('Chat has been cleared', 'info');
    });

    const handleUserList = (users: OnlineUser[]) => {
      setOnlineUsers(users);
      // Set current user from socket ID
      const currentUserData = users.find((u) => u.id === newSocket.id);
      if (currentUserData) {
        setUser((prevUser) => {
          if (!prevUser || prevUser.id !== newSocket.id) {
            return {
              id: newSocket.id,
              name: currentUserData.name,
              joinedAt: new Date().toISOString(),
              isAdmin: currentUserData.isAdmin,
            };
          }
          return prevUser;
        });
      }
    };

    newSocket.on('users:list', handleUserList);

    newSocket.on('users:update', (users: OnlineUser[]) => {
      setOnlineUsers(users);
      // Update user admin status if changed
      const currentUserData = users.find((u) => u.id === newSocket.id);
      if (currentUserData) {
        setUser((prevUser) => {
          if (prevUser && prevUser.id === newSocket.id) {
            return { ...prevUser, isAdmin: currentUserData.isAdmin };
          }
          return prevUser;
        });
      }
    });

    newSocket.on('typing:user', (data: TypingUser) => {
      setTypingUsers((prev) => {
        const filtered = prev.filter((u) => u.userId !== data.userId);
        return [...filtered, data];
      });
    });

    newSocket.on('typing:stop', (data: { userId: string }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);


  const sendMessage = (content: string, imageUrl?: string, imageType?: string) => {
    if (socket && (content.trim() || imageUrl)) {
      socket.emit('message:send', {
        content: content.trim() || '📷 Image',
        imageUrl,
        imageType,
      });
      stopTyping();
    }
  };

  const startTyping = () => {
    if (socket && user) {
      socket.emit('typing:start');
      
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Auto-stop typing after 3 seconds
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 3000);
    }
  };

  const stopTyping = () => {
    if (socket) {
      socket.emit('typing:stop');
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  const exportChat = async (format: 'json' | 'txt') => {
    try {
      const response = await fetch(`/api/export/${format}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-export.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showNotification(`Chat exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
      showNotification('Failed to export chat', 'error');
    }
  };


  const value = {
    socket,
    user,
    messages,
    onlineUsers,
    typingUsers,
    isConnected,
    sendMessage,
    startTyping,
    stopTyping,
    exportChat,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}

