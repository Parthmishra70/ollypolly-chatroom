import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';
import { OnlineUser } from '../types';
import { FiUsers } from 'react-icons/fi';
import { FiSettings } from 'react-icons/fi';
import { BsBoxArrowUpRight } from 'react-icons/bs';

interface OnlineUsersProps {
  users: OnlineUser[];
  currentUser: { id: string; name: string; isAdmin: boolean };
}

export default function OnlineUsers({ users, currentUser }: OnlineUsersProps) {
  const { exportChat } = useChat();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="hidden md:flex w-64 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-3">
          <FiUsers className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Online ({users.length})</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {currentUser.isAdmin && (
            <>
              <button
                onClick={() => exportChat('json')}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-xs"
                title="Export JSON"
              >
                📥 JSON
              </button>
              <button
                onClick={() => exportChat('txt')}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-xs"
                title="Export TXT"
              >
                📄 TXT
              </button>
            </>
          )}
          <a
            href="/api/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Stats Dashboard"
          >
            <BsBoxArrowUpRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </a>
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className={`flex items-center gap-2 p-2 rounded-lg ${
              user.id === currentUser.id
                ? 'bg-blue-100 dark:bg-blue-900/30'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-900 dark:text-white flex-1">
              {user.name}
              {user.id === currentUser.id && ' (You)'}
            </span>
            {user.isAdmin && <span className="text-xs">👑</span>}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
        <p>Connected to local server</p>
        <p className="mt-1">Office Chat v1.0</p>
      </div>
    </div>
  );
}

