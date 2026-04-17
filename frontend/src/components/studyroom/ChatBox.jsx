import { useState, useEffect, useRef } from 'react';
import { useRoom } from '../../context/RoomContext';
import { useAuth } from '../../context/AuthContext';
import { roomsApi } from '../../services/api';
import { formatRelative } from '../../utils/helpers';

export default function ChatBox({ roomId }) {
  const { messages, setMessages, sendMessage } = useRoom();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Load history once on mount
  useEffect(() => {
    roomsApi.getMessages(roomId).then(setMessages).catch(() => {});
  }, [roomId, setMessages]);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    sendMessage(text);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div className="card flex flex-col h-full min-h-0">
      <h3 className="font-semibold mb-3 text-sm text-gray-400 uppercase tracking-wide shrink-0">
        💬 Chat
      </h3>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pr-1">
        {messages.length === 0 && (
          <p className="text-gray-600 text-xs text-center pt-6">
            No messages yet. Say hello! 👋
          </p>
        )}
        {messages.map((msg, idx) => {
          const senderId = msg.user?.id || msg.userId;
          const isMe = senderId === user?.id;
          const name = msg.user?.displayName || msg.user?.username || '?';
          const initial = name[0].toUpperCase();
          const key = msg.id || `tmp-${idx}`;

          return (
            <div key={key} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className="w-7 h-7 rounded-full bg-primary-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                {initial}
              </div>

              {/* Bubble */}
              <div className={`max-w-[75%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="text-xs text-gray-500 mb-0.5 ml-1">{name}</span>
                )}
                <div
                  className={`px-3 py-2 rounded-2xl text-sm break-words ${
                    isMe
                      ? 'bg-primary-600 text-white rounded-tr-sm'
                      : 'bg-gray-800 text-gray-100 rounded-tl-sm'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-xs text-gray-600 mt-0.5 mx-1">
                  {msg.createdAt ? formatRelative(msg.createdAt) : 'just now'}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2 mt-3 shrink-0">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="input flex-1 text-sm py-1.5"
          maxLength={500}
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="btn-primary px-3 py-1.5 text-sm disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
