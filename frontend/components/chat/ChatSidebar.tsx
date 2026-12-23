import { useState, useEffect } from 'react';
import { useChatStore } from '../../lib/store/chatStore';
import { useAuthStore } from '../../lib/authStore';
import { searchStudents, Student } from '../../lib/api/profileApi';
import { Hash, MessageSquare, Search, Plus, UserPlus, X, AlertCircle, Loader2 } from 'lucide-react';

interface ChatSidebarProps {
  activeUserId: string;
}

type SidebarFilter = 'all' | 'projects' | 'direct';

export default function ChatSidebar({ activeUserId }: ChatSidebarProps) {
  const { conversations, activeChatId, setActiveChatId, ensureConversation, onlineUsers } = useChatStore();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarFilter, setSidebarFilter] = useState<SidebarFilter>('all');
  const [isDMModalOpen, setIsDMModalOpen] = useState(false);
  const [targetUserText, setTargetUserText] = useState('');
  const [availableUsers, setAvailableUsers] = useState<Student[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  useEffect(() => {
    if (!isDMModalOpen) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setSearchingUsers(true);
        const res = await searchStudents(targetUserText.trim(), undefined, 1, 20);
        if (cancelled) return;
        const filtered = (res.students || []).filter((s) => {
          if (s.id === activeUserId || (user?.id && s.id === user.id)) return false;
          const name = (s.name || '').toLowerCase();
          const spec = (s.specialization || '').toLowerCase();
          return (
            !name.includes('super admin') &&
            !name.includes('system administration') &&
            !spec.includes('super admin')
          );
        });
        setAvailableUsers(filtered);
      } catch {
        if (!cancelled) setAvailableUsers([]);
      } finally {
        if (!cancelled) setSearchingUsers(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isDMModalOpen, targetUserText, activeUserId, user?.id]);

  // Start new DM conversation with a selected real user
  const handleSelectDMUser = (target: Student) => {
    const dmId = `dm_${target.id}`;
    ensureConversation({
      id: dmId,
      name: target.name,
      isGroup: false,
    });
    setActiveChatId(dmId);
    setTargetUserText('');
    setIsDMModalOpen(false);
  };

  // Filter conversations based on user search
  const filteredConversations = conversations.filter((c) => {
    const name = c.name || c.id;
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const projectChats = filteredConversations.filter((c) => c.isGroup);
  const directChats = filteredConversations.filter((c) => !c.isGroup);

  const renderChatItem = (chat: (typeof filteredConversations)[number]) => {
    const isActive = activeChatId === chat.id;
    const isGroup = chat.isGroup;
    const dmTargetId = !isGroup ? chat.id.replace(/^dm_/, '') : '';
    const isTargetOnline = !isGroup && onlineUsers.has(dmTargetId);

    return (
      <button
        key={chat.id}
        onClick={() => setActiveChatId(chat.id)}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all duration-200 cursor-pointer border ${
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
                : isGroup
                ? 'bg-[#EFF6FF] text-[#2563EB]'
                : 'bg-slate-100 text-[#0B1F44]'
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
            {isGroup ? 'Project Channel' : 'Direct Message'}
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
  };

  return (
    <div
      className={`${
        activeChatId ? 'hidden md:flex' : 'flex'
      } h-full w-full flex-col border-r border-slate-200/80 bg-[#F8FAFC] md:w-72 lg:w-80 shrink-0`}
    >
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

      {/* Search Input & Channel/DM Switcher */}
      <div className="p-3.5 bg-white border-b border-slate-200/70 space-y-2.5">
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

        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
          {(
            [
              { key: 'all', label: 'All', count: filteredConversations.length },
              { key: 'projects', label: 'Projects', count: projectChats.length },
              { key: 'direct', label: 'Direct', count: directChats.length },
            ] as Array<{ key: SidebarFilter; label: string; count: number }>
          ).map((tab) => {
            const active = sidebarFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSidebarFilter(tab.key)}
                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B1F44] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-[#0B1F44]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Separated Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {filteredConversations.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No chats found
          </div>
        ) : (
          <>
            {(sidebarFilter === 'all' || sidebarFilter === 'projects') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-2 pt-0.5 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Project Channels
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {projectChats.length}
                  </span>
                </div>
                {projectChats.length === 0 ? (
                  <p className="px-2 py-3 text-[11px] text-slate-400 italic">
                    No project channels yet
                  </p>
                ) : (
                  projectChats.map(renderChatItem)
                )}
              </div>
            )}

            {sidebarFilter === 'all' && (
              <div className="border-t border-slate-200/80" />
            )}

            {(sidebarFilter === 'all' || sidebarFilter === 'direct') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-2 pt-0.5 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Direct Messages
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {directChats.length}
                  </span>
                </div>
                {directChats.length === 0 ? (
                  <p className="px-2 py-3 text-[11px] text-slate-400 italic">
                    No direct messages yet
                  </p>
                ) : (
                  directChats.map(renderChatItem)
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Direct Message Starter Modal */}
      {isDMModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl shadow-2xl p-6 relative overflow-hidden">
            <button
              onClick={() => {
                setIsDMModalOpen(false);
                setTargetUserText('');
              }}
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
              Search and select an available student to start a direct message.
            </p>

            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search available users by name..."
                  value={targetUserText}
                  onChange={(e) => setTargetUserText(e.target.value)}
                  className="w-full glass-input pl-10 pr-4 py-2.5 text-sm"
                  autoFocus
                />
              </div>

              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {searchingUsers ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
                    <span>Searching users...</span>
                  </div>
                ) : availableUsers.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-200/80 px-3.5 py-3 text-xs text-amber-800">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      {targetUserText.trim()
                        ? `No user found matching "${targetUserText.trim()}".`
                        : 'No other available users found.'}
                    </span>
                  </div>
                ) : (
                  availableUsers.map((student) => {
                    const isOnline = onlineUsers.has(student.id);
                    return (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => handleSelectDMUser(student)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border border-slate-200/70 bg-white hover:border-[#2563EB]/50 hover:bg-[#EFF6FF]/40 transition-all cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <div className="w-9 h-9 rounded-xl bg-[#0B1F44] text-white text-xs font-bold flex items-center justify-center uppercase">
                              {student.name.charAt(0)}
                            </div>
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                                isOnline ? 'bg-emerald-500' : 'bg-slate-300'
                              }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#0B1F44] truncate">
                              {student.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {student.specialization || 'Student'}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#2563EB] shrink-0">
                          Chat
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDMModalOpen(false);
                    setTargetUserText('');
                  }}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
