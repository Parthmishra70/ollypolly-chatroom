import { useEffect } from 'react';
import { Message } from '../types';
import { format } from 'date-fns';
import { IoMdClose } from 'react-icons/io';

interface ImageModalProps {
  message: Message;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageModal({ message, isOpen, onClose }: ImageModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !message.imageUrl) {
    return null;
  }

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return format(date, 'MMM d, yyyy HH:mm');
    } catch {
      return timestamp;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-7xl max-h-[90vh] w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors p-2"
          aria-label="Close"
        >
          <IoMdClose className="w-8 h-8" />
        </button>

        {/* Image Container */}
        <div className="relative max-w-full max-h-[80vh] flex items-center justify-center">
          <img
            src={message.imageUrl}
            alt={message.content || 'Image'}
            className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {/* Image Info */}
        <div className="mt-4 text-white text-center max-w-2xl">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="font-semibold">{message.userName}</span>
            <span className="text-gray-400">•</span>
            <span className="text-sm text-gray-400">{formatTime(message.timestamp)}</span>
          </div>
          {message.content && message.content !== '📷 Image' && (
            <p className="text-gray-200 text-sm break-words">{message.content}</p>
          )}
        </div>

        {/* Download Button */}
        <a
          href={message.imageUrl}
          download={`image-${message.id}.${message.imageType?.split('/')[1] || 'png'}`}
          className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          Download Image
        </a>
      </div>

      {/* Click outside to close hint */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-sm opacity-60">
        Press ESC or click outside to close
      </div>
    </div>
  );
}

