import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (user) {
      setShowJoinModal(false);
    }
  }, [user]);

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
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">💬 Office Chat</h1>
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

