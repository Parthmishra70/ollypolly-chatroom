import { useState, FormEvent } from 'react';
import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';

interface JoinModalProps {
  onJoin: () => void;
}

export default function JoinModal({ onJoin }: JoinModalProps) {
  const [name, setName] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const { socket } = useChat();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      alert('Name must be at least 2 characters');
      return;
    }

    if (socket) {
      socket.emit('user:join', { name: name.trim(), adminPassword: showAdmin ? adminPassword : undefined });
      
      // Wait for successful join
      const handleSuccess = () => {
        onJoin();
      };
      
      const handleError = (error: { message: string }) => {
        alert(error.message);
      };

      socket.once('chat:history', handleSuccess);
      socket.once('error', handleError);

      // Cleanup timeout
      setTimeout(() => {
        socket.off('chat:history', handleSuccess);
        socket.off('error', handleError);
      }, 5000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md ${
          theme === 'dark' ? 'dark' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">💬 Join Office Chat</h2>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white outline-none"
              autoFocus
              minLength={2}
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="admin"
              checked={showAdmin}
              onChange={(e) => setShowAdmin(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="admin" className="text-sm text-gray-700 dark:text-gray-300">
              Join as Admin
            </label>
          </div>

          {showAdmin && (
            <div>
              <label htmlFor="adminPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Admin Password
              </label>
              <input
                id="adminPassword"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white outline-none"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Default: admin123 (can be changed in .admin-password file)
              </p>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Join Chat
          </button>
        </form>

        <p className="mt-4 text-xs text-center text-gray-500 dark:text-gray-400">
          This is a local LAN chatroom. No data is sent outside your network.
        </p>
      </div>
    </div>
  );
}

