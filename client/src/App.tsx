import { useState, useEffect, useRef } from 'react';
import { ChatProvider } from './contexts/ChatContext';
import { ThemeProvider } from './contexts/ThemeContext';
import JoinModal from './components/JoinModal';
import ChatWindow from './components/ChatWindow';
import OnlineUsers from './components/OnlineUsers';
import TypingIndicator from './components/TypingIndicator';
import MessageInput from './components/MessageInput';
import Toast from './components/Toast';
import { useChat } from './hooks/useChat';
import { useTheme } from './hooks/useTheme';
import { useNotification } from './hooks/useNotification';

function AppContent() {
  const { user, messages, onlineUsers, typingUsers, isConnected } = useChat();
  const { theme } = useTheme();
  const { notifications, removeNotification } = useNotification();
  const [showJoinModal, setShowJoinModal] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastMessageSender, setLastMessageSender] = useState<string | null>(null);
  const [isWindowFocused, setIsWindowFocused] = useState(true);

  useEffect(() => {
    if (user) {
      setShowJoinModal(false);
    }
  }, [user]);

  // Track unread messages and window focus
  useEffect(() => {
    const handleFocus = () => setIsWindowFocused(true);
    const handleBlur = () => setIsWindowFocused(false);

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Track last seen message index
  const lastSeenMessageRef = useRef<number>(-1);

  // Track new messages when window is not focused
  useEffect(() => {
    if (!user || messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage) return;

    // If window is focused, mark all messages as seen
    if (isWindowFocused) {
      lastSeenMessageRef.current = messages.length - 1;
      setUnreadCount(0);
      setLastMessageSender(null);
      document.title = 'Office Chat';
      return;
    }

    // Only count messages from others, not system messages
    if (lastMessage.userId !== user.id && !lastMessage.isSystem) {
      // Check if this is a new message we haven't seen
      const lastSeenIndex = lastSeenMessageRef.current;
      const currentIndex = messages.length - 1;
      
      if (currentIndex > lastSeenIndex) {
        // New message arrived while tab was in background
        setUnreadCount((prev) => prev + 1);
        setLastMessageSender(lastMessage.userName);
      }
    }
  }, [messages, user, isWindowFocused]);

  // Reset unread count when window is focused
  useEffect(() => {
    if (isWindowFocused) {
      // Mark all current messages as seen
      if (messages.length > 0) {
        lastSeenMessageRef.current = messages.length - 1;
      }
      setUnreadCount(0);
      setLastMessageSender(null);
      // Reset browser tab title
      document.title = 'Office Chat';
    }
  }, [isWindowFocused, messages.length]);

  // Update browser tab title with red emoji when new messages arrive
  useEffect(() => {
    if (unreadCount > 0) {
      if (lastMessageSender) {
        document.title = `🔴 Office Chat (${unreadCount}) - ${lastMessageSender}`;
      } else {
        document.title = `🔴 Office Chat (${unreadCount})`;
      }
    } else {
      document.title = 'Office Chat';
    }
  }, [unreadCount, lastMessageSender]);

  if (!user || showJoinModal) {
    return (
      <>
        <JoinModal onJoin={() => setShowJoinModal(false)} />
        {notifications.map((notif) => (
          <Toast
            key={notif.id}
            message={notif.message}
            type={notif.type}
            onClose={() => removeNotification(notif.id)}
          />
        ))}
      </>
    );
  }

  return (
    <div className={`min-h-screen transition-colors ${theme === 'dark' ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <div className="flex h-screen overflow-hidden flex-col md:flex-row">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                💬 Office Chat
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </h1>
              {unreadCount > 0 && lastMessageSender && (
                <span className="text-sm text-red-600 dark:text-red-400 font-medium animate-pulse">
                  New message from {lastMessageSender}
                </span>
              )}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {onlineUsers.length} online
              </span>
            </div>
          </header>

          {/* Chat Messages */}
          <ChatWindow messages={messages} currentUserId={user.id} />

          {/* Typing Indicator */}
          <TypingIndicator typingUsers={typingUsers} />

          {/* Message Input */}
          <MessageInput />
        </div>

        {/* Online Users Sidebar */}
        <OnlineUsers users={onlineUsers} currentUser={user} />
      </div>

      {/* Toast Notifications */}
      {notifications.map((notif) => (
        <Toast
          key={notif.id}
          message={notif.message}
          type={notif.type}
          onClose={() => removeNotification(notif.id)}
        />
      ))}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </ThemeProvider>
  );
}

export default App;

