import { useEffect, useRef, useState } from 'react';
import { Message } from '../types';
import { format } from 'date-fns';
import { useTheme } from '../hooks/useTheme';
import ImageModal from './ImageModal';

interface ChatWindowProps {
  messages: Message[];
  currentUserId: string;
}

export default function ChatWindow({ messages, currentUserId }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [selectedImage, setSelectedImage] = useState<Message | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatMessageTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24) {
        return format(date, 'HH:mm');
      } else {
        return format(date, 'MMM d, HH:mm');
      }
    } catch {
      return timestamp;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500 dark:text-gray-400">No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((message) => {
          const isOwnMessage = message.userId === currentUserId;
          const isSystem = message.isSystem;
          const isAnnouncement = (message as any).type === 'announcement';

          return (
            <div
              key={message.id}
              className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} ${
                isSystem ? 'justify-center' : ''
              }`}
            >
              <div
                className={`max-w-[85%] sm:max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg ${
                  isSystem
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-sm'
                    : isAnnouncement
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 font-semibold'
                    : isOwnMessage
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'
                }`}
              >
                {!isSystem && !isOwnMessage && (
                  <div className="text-xs font-semibold mb-1 opacity-80">
                    {message.userName}
                    {message.userName && (message as any).isAdmin && ' 👑'}
                  </div>
                )}
                {message.imageUrl && (
                  <div className="mb-2">
                    <img
                      src={message.imageUrl}
                      alt={message.content || 'Image'}
                      className="max-w-full max-h-96 rounded-lg cursor-pointer hover:opacity-90 transition-opacity hover:ring-2 hover:ring-blue-400"
                      onClick={() => {
                        // Open image in modal
                        setSelectedImage(message);
                      }}
                      loading="lazy"
                      title="Click to view full size"
                    />
                  </div>
                )}
                {message.content && (
                  <div className="text-sm whitespace-pre-wrap break-words">
                    {message.content}
                  </div>
                )}
                <div
                  className={`text-xs mt-1 ${
                    isOwnMessage ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {formatMessageTime(message.timestamp)}
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />

      {/* Image Modal */}
      {selectedImage && (
        <ImageModal
          message={selectedImage}
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </div>
  );
}

