'use client';

import { useEffect, useState } from 'react';
import ChatSidebar from '../../../components/chat/ChatSidebar';
import ChatWindow from '../../../components/chat/ChatWindow';
import InvitationsPanel from '../../../components/ai/InvitationsPanel';
import { useChatStore } from '../../../lib/store/chatStore';
import { useAuthStore } from '../../../lib/authStore';
import { api } from '../../../lib/api';
import { initSocket, disconnectSocket } from '../../../lib/sockets/chatSocket';
import { MessageSquare, Mail } from 'lucide-react';

type MessagesTab = 'chats' | 'invites';

export default function MessagesPage() {
  const { fetchConversations, ensureConversation, setActiveChatId } = useChatStore();
  const { user } = useAuthStore();
  const [activeUser, setActiveUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MessagesTab>('chats');
  const [pendingInvites, setPendingInvites] = useState<number>(0);

  // Read current active user ID and optional ?teamId= / ?dm= / ?tab=invites target from URL query
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const queryUserId = searchParams.get('userId');
      const teamId = searchParams.get('teamId');
      const dmTarget = searchParams.get('dm');
      const targetName = searchParams.get('name');
      const tab = searchParams.get('tab');
      const storedUserId = localStorage.getItem('userId');

      const currentUserId = user?.id || queryUserId || storedUserId;
      if (!currentUserId) return;

      setActiveUser(currentUserId);
      localStorage.setItem('userId', currentUserId);

      if (tab === 'invites' && !teamId && !dmTarget) {
        setActiveTab('invites');
      } else if (teamId) {
        setActiveTab('chats');
        ensureConversation({
          id: teamId,
          name: targetName || 'Project Team Chat',
          isGroup: true,
          teamId,
        });
        setActiveChatId(teamId);
      } else if (dmTarget) {
        setActiveTab('chats');
        const dmId = `dm_${dmTarget}`;
        ensureConversation({
          id: dmId,
          name: targetName || dmTarget,
          isGroup: false,
        });
        setActiveChatId(dmId);
      }
    }
  }, [user?.id, ensureConversation, setActiveChatId]);

  // Connect socket, fetch chats, and load pending invitations count
  useEffect(() => {
    if (!activeUser) return;

    initSocket(activeUser);
    fetchConversations(activeUser);

    api
      .get('/teams/invites/me')
      .then(({ data }) => {
        if (Array.isArray(data)) {
          setPendingInvites(data.filter((i: any) => i.status === 'PENDING').length);
        }
      })
      .catch(() => {});

    return () => {
      disconnectSocket();
    };
  }, [activeUser, fetchConversations]);

  const handleSwitchTab = (tab: MessagesTab) => {
    setActiveTab(tab);
    if (tab === 'chats' && activeUser) {
      fetchConversations(activeUser);
    }
  };

  if (!activeUser) {
    return (
      <div className="flex h-[calc(100vh-140px)] w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-120px)] md:h-[calc(100vh-140px)] w-full max-w-7xl flex-col gap-3">
      {/* Top Switcher: Chats vs Project Invitations */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs gap-1">
          <button
            type="button"
            onClick={() => handleSwitchTab('chats')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'chats'
                ? 'bg-[#0B1F44] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F44] hover:bg-slate-50'
            }`}
          >
            <MessageSquare size={14} />
            <span>Chats</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('invites')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'invites'
                ? 'bg-[#0B1F44] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F44] hover:bg-slate-50'
            }`}
          >
            <Mail size={14} />
            <span>Invitations</span>
            {pendingInvites > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === 'invites'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#2563EB] text-white'
                }`}
              >
                {pendingInvites}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'chats' ? (
        <div className="flex flex-1 min-h-0 w-full overflow-hidden border border-slate-200/80 bg-white shadow-sm rounded-3xl">
          <ChatSidebar activeUserId={activeUser} />
          <ChatWindow activeUserId={activeUser} />
        </div>
      ) : (
        <div className="flex-1 min-h-0 w-full overflow-y-auto border border-slate-200/80 bg-[#F8FAFC] shadow-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6">
          <InvitationsPanel onPendingCountChange={setPendingInvites} />
        </div>
      )}
    </div>
  );
}
