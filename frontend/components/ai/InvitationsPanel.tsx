'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import Toast from '../Toast';
import {
  Check,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  MailOpen,
  ArrowRight,
  MessageSquare,
  Users,
  Calendar,
  Loader2,
} from 'lucide-react';

interface InviteProjectOwner {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

interface InviteItem {
  id: string;
  teamId: string;
  userId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  type: 'INVITE' | 'APPLICATION';
  createdAt: string;
  team?: {
    id: string;
    members?: Array<{ userId: string }>;
    project?: {
      id: string;
      title: string;
      description: string;
      imageUrl?: string | null;
      teamSize: number;
      category?: { id: string; name: string } | null;
      owner?: InviteProjectOwner | null;
    } | null;
  } | null;
}

type InviteFilter = 'ALL' | 'PENDING' | 'ACCEPTED' | 'DECLINED';

interface InvitationsPanelProps {
  onPendingCountChange?: (count: number) => void;
}

export default function InvitationsPanel({ onPendingCountChange }: InvitationsPanelProps) {
  const [invites, setInvites] = useState<InviteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<InviteFilter>('ALL');
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const fetchInvites = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/teams/invites/me');
      const list: InviteItem[] = Array.isArray(data) ? data : [];
      setInvites(list);
      const pending = list.filter((i) => i.status === 'PENDING').length;
      onPendingCountChange?.(pending);
    } catch (err) {
      console.error('Failed to load invitations:', err);
      setToastType('error');
      setToastMsg('Failed to load your project invitations.');
    } finally {
      setLoading(false);
    }
  }, [onPendingCountChange]);

  useEffect(() => {
    fetchInvites();
  }, [fetchInvites]);

  const handleRespond = async (invite: InviteItem, status: 'ACCEPTED' | 'DECLINED') => {
    try {
      setRespondingId(invite.id);
      await api.put(`/teams/${invite.teamId}/invite/${invite.id}`, { status });
      setInvites((prev) => {
        const next = prev.map((item) =>
          item.id === invite.id ? { ...item, status } : item
        );
        onPendingCountChange?.(next.filter((i) => i.status === 'PENDING').length);
        return next;
      });
      setToastType('success');
      setToastMsg(
        status === 'ACCEPTED'
          ? `You joined "${invite.team?.project?.title || 'the project'}"!`
          : `Declined invitation to "${invite.team?.project?.title || 'the project'}".`
      );
    } catch (err: any) {
      setToastType('error');
      setToastMsg(err.response?.data?.error || 'Could not update invitation.');
    } finally {
      setRespondingId(null);
    }
  };

  const counts = {
    ALL: invites.length,
    PENDING: invites.filter((i) => i.status === 'PENDING').length,
    ACCEPTED: invites.filter((i) => i.status === 'ACCEPTED').length,
    DECLINED: invites.filter((i) => i.status === 'DECLINED').length,
  };

  const filteredInvites =
    filter === 'ALL' ? invites : invites.filter((i) => i.status === filter);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="h-56 rounded-3xl bg-white border border-slate-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toastMsg && (
        <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg(null)} />
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'ALL', label: 'All Invitations' },
            { key: 'PENDING', label: 'Pending' },
            { key: 'ACCEPTED', label: 'Accepted' },
            { key: 'DECLINED', label: 'Rejected' },
          ] as Array<{ key: InviteFilter; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#0B1F44] text-white border-[#0B1F44] shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#2563EB]/40 hover:text-[#0B1F44]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {filteredInvites.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-2.5 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <MailOpen size={20} />
          </div>
          <p className="text-base font-bold text-[#0B1F44]">
            {filter === 'ALL'
              ? 'No invitations yet'
              : `No ${filter === 'DECLINED' ? 'rejected' : filter.toLowerCase()} invitations`}
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            When project owners invite you to collaborate on a project, their invitations will appear here so you can accept or decline.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredInvites.map((invite) => {
            const project = invite.team?.project;
            const ownerName = project?.owner?.name || 'Project Owner';
            const memberCount = invite.team?.members?.length ?? 1;
            const teamSize = project?.teamSize ?? 1;
            const isBusy = respondingId === invite.id;

            const statusBadge =
              invite.status === 'ACCEPTED' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                  <CheckCircle2 size={12} />
                  Accepted
                </span>
              ) : invite.status === 'DECLINED' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                  <XCircle size={12} />
                  Rejected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                  <Clock size={12} />
                  Pending
                </span>
              );

            return (
              <div
                key={invite.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {project?.category?.name && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold">
                            {project.category.name}
                          </span>
                        )}
                        {statusBadge}
                      </div>
                      <h3 className="text-lg font-bold text-[#0B1F44] truncate font-display">
                        {project?.title || 'Project Invitation'}
                      </h3>
                    </div>
                  </div>

                  {project?.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#0B1F44] text-white text-[10px] font-bold flex items-center justify-center uppercase">
                        {ownerName.charAt(0)}
                      </div>
                      <span>
                        Invited by <strong className="text-[#0B1F44]">{ownerName}</strong>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1">
                      <Users size={13} className="text-slate-400" />
                      {memberCount}/{teamSize} joined
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={13} className="text-slate-400" />
                      {new Date(invite.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  {project?.id && (
                    <Link
                      href={`/projects/${project.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F44] hover:text-[#2563EB] transition-colors"
                    >
                      <span>View Project</span>
                      <ArrowRight size={13} />
                    </Link>
                  )}

                  <div className="flex items-center gap-2 ml-auto">
                    {invite.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRespond(invite, 'DECLINED')}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                        >
                          <X size={13} />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespond(invite, 'ACCEPTED')}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1F44] hover:bg-[#16336B] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Check size={13} />
                          )}
                          <span>Accept</span>
                        </button>
                      </>
                    )}

                    {invite.status === 'ACCEPTED' && project && (
                      <Link
                        href={`/messages?teamId=${encodeURIComponent(invite.teamId)}&name=${encodeURIComponent(project.title)}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] !text-white text-xs font-semibold shadow-xs transition-all"
                      >
                        <MessageSquare size={13} />
                        <span>Open Team Chat</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
