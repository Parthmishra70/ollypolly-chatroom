import { useState, KeyboardEvent, useRef, ClipboardEvent, DragEvent, ChangeEvent } from 'react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { useChat } from '../hooks/useChat';
import { useTheme } from '../hooks/useTheme';
import { IoMdSend } from 'react-icons/io';
import { BsEmojiSmile } from 'react-icons/bs';
import { FiImage } from 'react-icons/fi';

export default function MessageInput() {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { sendMessage, startTyping, stopTyping } = useChat();
  const { theme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if (message.trim() || imageFile) {
      if (imageFile) {
        // Convert image to base64
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          sendMessage(message || '📷 Image', base64String, imageFile.type);
          setImagePreview(null);
          setImageFile(null);
          setMessage('');
        };
        reader.readAsDataURL(imageFile);
      } else {
        sendMessage(message);
        setMessage('');
      }
      setShowEmojiPicker(false);
      stopTyping();
    }
  };

  const handlePaste = async (e: ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          handleImageFile(file);
        }
        return;
      }
    }
  };

  const handleImageFile = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleImageFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      startTyping();
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessage((prev) => prev + emojiData.emoji);
    inputRef.current?.focus();
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      {/* Image Preview */}
      {imagePreview && (
        <div className="mb-3 relative inline-block">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-w-xs max-h-48 rounded-lg border border-gray-300 dark:border-gray-600"
            />
            <button
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold"
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div
        className="flex items-center gap-2 relative"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Emoji picker"
          >
            <BsEmojiSmile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          {showEmojiPicker && (
            <div className="absolute bottom-full mb-2 left-0 z-10">
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                theme={theme === 'dark' ? 'dark' : 'light'}
                width={350}
                height={400}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Upload image"
          title="Upload image (or paste from clipboard)"
        >
          <FiImage className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <input
          ref={inputRef}
          type="text"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (e.target.value.trim()) {
              startTyping();
            } else {
              stopTyping();
            }
          }}
          onPaste={handlePaste}
          onKeyPress={handleKeyPress}
          onBlur={() => {
            // Delay hiding emoji picker to allow clicking
            setTimeout(() => setShowEmojiPicker(false), 200);
          }}
          placeholder={imageFile ? "Add a caption (optional)..." : "Type a message or paste image..."}
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white outline-none"
        />

        <button
          onClick={handleSend}
          disabled={!message.trim() && !imageFile}
          className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          aria-label="Send message"
        >
          <IoMdSend className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

