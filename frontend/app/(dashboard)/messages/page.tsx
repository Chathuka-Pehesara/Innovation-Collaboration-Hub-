'use client';

import { useEffect, useState } from 'react';
import ChatSidebar from '../../../components/chat/ChatSidebar';
import ChatWindow from '../../../components/chat/ChatWindow';
import { useChatStore } from '../../../lib/store/chatStore';
import { initSocket, disconnectSocket } from '../../../lib/sockets/chatSocket';

export default function MessagesPage() {
  const { fetchConversations, setActiveChatId } = useChatStore();
  const [activeUser, setActiveUser] = useState<string | null>(null);

  // Read current active user ID and optional ?dm= target from URL query
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const queryUserId = searchParams.get('userId');
      const dmTarget = searchParams.get('dm');
      const storedUserId = localStorage.getItem('userId');

      const currentUserId = queryUserId || storedUserId || 'user_123';
      setActiveUser(currentUserId);
      localStorage.setItem('userId', currentUserId);

      if (dmTarget) {
        setActiveChatId(`dm_${dmTarget}`);
      }
    }
  }, [setActiveChatId]);

  // Connect socket and fetch chats
  useEffect(() => {
    if (!activeUser) return;

    // Connect socket for the current logged in user
    initSocket(activeUser);

    // Load conversation lists (teams and direct messages)
    fetchConversations(activeUser);

    return () => {
      disconnectSocket();
    };
  }, [activeUser, fetchConversations]);

  if (!activeUser) {
    return (
      <div className="flex h-[calc(100vh-140px)] w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-140px)] w-full overflow-hidden">
      <div className="mx-auto flex w-full max-w-7xl overflow-hidden border border-slate-200/80 bg-white shadow-sm rounded-3xl h-full">
        {/* Chat Sidebar Column */}
        <ChatSidebar activeUserId={activeUser} />

        {/* Chat Window Column */}
        <ChatWindow activeUserId={activeUser} />
      </div>
    </div>
  );
}
