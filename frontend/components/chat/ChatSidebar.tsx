import { useState } from 'react';
import { useChatStore } from '../../lib/store/chatStore';
import { useAuthStore } from '../../lib/authStore';
import { Hash, MessageSquare, Search, Plus, UserPlus, X } from 'lucide-react';

interface ChatSidebarProps {
  activeUserId: string;
}

export default function ChatSidebar({ activeUserId }: ChatSidebarProps) {
  const { conversations, activeChatId, setActiveChatId, onlineUsers } = useChatStore();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDMModalOpen, setIsDMModalOpen] = useState(false);
  const [targetUserText, setTargetUserText] = useState('');

  // Start new DM conversation
  const handleStartDM = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserText.trim()) return;

    // Direct Messages map their chat using active user and target user
    // We select the DM chat by triggering active store selection.
    // In our store, we will dynamically select or fetch the messages.
    setActiveChatId(`dm_${targetUserText.trim()}`);
    setTargetUserText('');
    setIsDMModalOpen(false);
  };

  // Filter conversations based on user search
  const filteredConversations = conversations.filter(c => {
    const name = c.name || c.id;
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="flex h-full w-full flex-col border-r border-slate-200/80 bg-[#F8FAFC] sm:w-80 shrink-0">
      {/* Dark-Navy Co Hub Sidebar Header */}
      <div className="relative overflow-hidden p-5 bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] text-white flex items-center justify-between">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="absolute -right-2 -bottom-2 w-24 h-auto opacity-[0.14] pointer-events-none select-none"
        />
        <div className="min-w-0 relative z-10">
          <h2 className="text-lg font-extrabold !text-white font-display tracking-tight">
            Messages
          </h2>
          <p className="text-xs text-blue-200/85 truncate mt-0.5">
            {user?.name || user?.email || activeUserId}
          </p>
        </div>
        <button
          onClick={() => setIsDMModalOpen(true)}
          className="relative z-10 w-9 h-9 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0B1F44] border border-white/20 flex items-center justify-center transition-all hover:-translate-y-0.5 cursor-pointer shrink-0"
          title="New Direct Message"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Search Input */}
      <div className="p-3.5 bg-white border-b border-slate-200/70">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full glass-input pl-10 pr-4 py-2.5 text-xs"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        <p className="px-2 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Channels &amp; Direct Chats
        </p>
        {filteredConversations.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No chats found
          </div>
        ) : (
          filteredConversations.map((chat) => {
            const isActive = activeChatId === chat.id;
            const isGroup = chat.isGroup;
            const isTargetOnline = !isGroup && chat.name && onlineUsers.has(chat.name);

            return (
              <button
                key={chat.id}
                onClick={() => setActiveChatId(chat.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl transition-all duration-200 cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0B1F44] to-[#1D4ED8] !text-white border-transparent shadow-md'
                    : 'bg-white text-[#0B1F44] border-slate-200/70 hover:border-[#2563EB]/40 hover:shadow-xs'
                }`}
              >
                {/* Chat Icon */}
                <div className="relative shrink-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-[#EFF6FF] text-[#2563EB]'
                    }`}
                  >
                    {isGroup ? (
                      <Hash className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </div>

                  {!isGroup && (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full border-2 ${
                        isActive ? 'border-[#0B1F44]' : 'border-white'
                      } ${isTargetOnline ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    />
                  )}
                </div>

                {/* Conversation metadata */}
                <div className="flex-1 text-left min-w-0">
                  <span
                    className={`text-sm font-semibold truncate block ${
                      isActive ? '!text-white' : 'text-[#0B1F44]'
                    }`}
                  >
                    {chat.name || 'Conversation'}
                  </span>
                  <span
                    className={`text-[11px] block truncate ${
                      isActive ? 'text-blue-100/80' : 'text-slate-400'
                    }`}
                  >
                    {isGroup ? 'Team Channel' : 'Direct Message'}
                  </span>
                </div>

                {/* Unread count badge */}
                {(chat as any).unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive
                        ? 'bg-white text-[#0B1F44]'
                        : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    {(chat as any).unreadCount}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Direct Message Starter Modal */}
      {isDMModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl shadow-2xl p-6 relative overflow-hidden">
            <button
              onClick={() => setIsDMModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F44] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-[#0B1F44] mb-1.5 flex items-center gap-2 font-display">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <UserPlus className="h-4 w-4" />
              </span>
              Start a Conversation
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter a Username or ID to open a secure direct message chat.
            </p>

            <form onSubmit={handleStartDM} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Username (e.g. user_abc)"
                value={targetUserText}
                onChange={(e) => setTargetUserText(e.target.value)}
                className="w-full glass-input px-4 py-3 text-sm"
                autoFocus
              />

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDMModalOpen(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary px-5 py-2 text-xs"
                >
                  Chat Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
