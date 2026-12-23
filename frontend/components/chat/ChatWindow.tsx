import { useEffect, useRef, useState } from 'react';
import { useChatStore } from '../../lib/store/chatStore';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { Paperclip, Send, AlertCircle, Hash, MessageSquare, ArrowLeft } from 'lucide-react';
import { emitTypingStart, emitTypingStop, emitReadReceipt } from '../../lib/sockets/chatSocket';

interface ChatWindowProps {
  activeUserId: string;
}

export default function ChatWindow({ activeUserId }: ChatWindowProps) {
  const { 
    conversations,
    activeChatId, 
    setActiveChatId,
    messages, 
    sendMessage, 
    sendAttachment, 
    fetchMessages, 
    typingUsers, 
    isSocketConnected 
  } = useChatStore();

  const activeConversation = conversations.find((c) => c.id === activeChatId);
  const activeChatTitle =
    activeConversation?.name ||
    (activeChatId?.startsWith('dm_') ? activeChatId.replace('dm_', '') : 'Team Channel');

  const [inputText, setInputText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch messages when activeChatId changes
  useEffect(() => {
    if (activeChatId) {
      fetchMessages(activeChatId);
    }
  }, [activeChatId, fetchMessages]);

  // Emit read receipts when new messages are loaded or read
  useEffect(() => {
    if (activeChatId && messages.length > 0) {
      emitReadReceipt(activeChatId, activeUserId);
    }
  }, [activeChatId, messages, activeUserId]);

  // Auto scroll messages stream to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  // Handle typing event triggers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);

    if (!activeChatId) return;

    if (!isTyping) {
      setIsTyping(true);
      emitTypingStart(activeChatId, activeUserId, activeUserId);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      emitTypingStop(activeChatId, activeUserId);
    }, 2000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatId) return;

    const text = inputText.trim();
    setSendError(null);
    setInputText('');

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    setIsTyping(false);
    emitTypingStop(activeChatId, activeUserId);

    try {
      await sendMessage(activeChatId, activeUserId, text);
    } catch (err: any) {
      setInputText(text);
      setSendError(err?.response?.data?.error || 'Failed to send message. Please try again.');
    }
  };

  // Handle file uploads/attachments
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !activeChatId) return;

    const file = files[0];
    await sendAttachment(activeChatId, activeUserId, file);
    
    // Clear input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!activeChatId) {
    return (
      <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF]/70 p-8 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-5">
          <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#1D4ED8] flex items-center justify-center text-white shadow-md">
            <MessageSquare className="h-7 w-7" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-extrabold text-[#0B1F44] font-display">
              Your Workspace Chat
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Select a team channel on the left or start a direct message for file sharing and real-time collaboration.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 p-3 flex flex-col items-center gap-1.5">
              <Hash size={15} className="text-[#2563EB]" />
              <span className="text-[11px] font-semibold text-[#0B1F44]">Channels</span>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 p-3 flex flex-col items-center gap-1.5">
              <MessageSquare size={15} className="text-[#2563EB]" />
              <span className="text-[11px] font-semibold text-[#0B1F44]">Direct Chat</span>
            </div>
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 p-3 flex flex-col items-center gap-1.5">
              <Paperclip size={15} className="text-[#2563EB]" />
              <span className="text-[11px] font-semibold text-[#0B1F44]">File Share</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get active typing users in this specific chat (excluding self)
  const typists = (typingUsers[activeChatId] || []).filter(u => u !== activeUserId);
  let typingText = '';
  if (typists.length === 1) {
    typingText = `${typists[0]} is typing...`;
  } else if (typists.length > 1) {
    typingText = `${typists.length} people are typing...`;
  }

  return (
    <div className="flex flex-1 flex-col h-full bg-white dark:bg-slate-900 overflow-hidden relative">
      {/* Polling/Connection Alert Banner */}
      {!isSocketConnected && (
        <div className="flex items-center gap-2 bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs text-amber-600 dark:text-amber-400 font-semibold animate-pulse">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Real-time connection lost. Reconnecting... (Fallback HTTP polling active every 5s)</span>
        </div>
      )}

      {/* Chat Area Header */}
      <div className="p-3 sm:p-4 border-b border-slate-200/80 bg-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveChatId(null)}
            aria-label="Back to conversations"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0B1F44] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#EFF6FF] text-[#2563EB] rounded-xl flex items-center justify-center shrink-0">
            {activeChatId.startsWith('dm_') ? (
              <MessageSquare className="h-5 w-5" />
            ) : (
              <Hash className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#0B1F44] font-display truncate text-sm sm:text-base">
              {activeChatTitle}
            </h3>
            <p className="text-[11px] text-slate-500 truncate">
              {activeChatId.startsWith('dm_') ? 'Secure Direct Conversation' : 'Team Workspace Discussion'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <span className="text-xs font-medium">No messages yet. Start the conversation below.</span>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble 
              key={message.id} 
              message={message} 
              isOwn={message.senderId === activeUserId} 
            />
          ))
        )}

        {/* Dynamic Typing Indicators */}
        {typists.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 py-1">
            <TypingIndicator />
            <span>{typingText}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Composer Area */}
      <div className="p-4 border-t border-slate-200/80 bg-white shrink-0 space-y-2">
        {sendError && (
          <p className="text-xs text-rose-600 font-medium px-2">{sendError}</p>
        )}
        <form onSubmit={handleSend} className="flex gap-2 items-center">
          {/* File attachment picker */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-white text-slate-500 hover:text-slate-700 border border-slate-200/60 rounded-xl hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-all shrink-0"
            title="Attach a file (Max 10MB)"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          {/* Text Input */}
          <input
            type="text"
            placeholder="Type your message..."
            value={inputText}
            onChange={handleInputChange}
            className="flex-1 glass-input px-4 py-3 text-sm focus:outline-none"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 bg-[#0B1F44] text-white rounded-full hover:bg-[#16336B] shadow-sm hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 transition-all shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
