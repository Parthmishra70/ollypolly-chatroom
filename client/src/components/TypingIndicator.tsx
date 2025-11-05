import { TypingUser } from '../types';

interface TypingIndicatorProps {
  typingUsers: TypingUser[];
}

export default function TypingIndicator({ typingUsers }: TypingIndicatorProps) {
  if (typingUsers.length === 0) {
    return null;
  }

  const names = typingUsers.map((u) => u.userName).join(', ');

  return (
    <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
      <p className="text-sm text-gray-500 dark:text-gray-400 italic animate-pulse">
        {names} {typingUsers.length === 1 ? 'is' : 'are'} typing...
      </p>
    </div>
  );
}

