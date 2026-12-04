'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { findTeammatesApi, TeammateResult } from '@/lib/api/aiApi';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import CustomSelect from '../ui/CustomSelect';
import Toast from '../Toast';
import { Award, UserPlus, Loader2, ArrowRight, ShieldCheck, MessageSquare, X, FolderKanban } from 'lucide-react';

interface OwnedProject {
  id: string;
  title: string;
  status: string;
  team?: { id: string } | null;
}

function isSuperAdminUser(tm: TeammateResult): boolean {
  const spec = (tm.specialization || '').toLowerCase();
  const name = (tm.name || '').toLowerCase();
  return spec === 'super admin' || name === 'system administration' || name === 'super admin';
}

export default function AIMatchPanel() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [teammates, setTeammates] = useState<TeammateResult[]>([]);
  const [ownedProjects, setOwnedProjects] = useState<OwnedProject[]>([]);
  const [inviteTarget, setInviteTarget] = useState<{ userId: string; name: string } | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [invitingId, setInvitingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadMatches() {
      try {
        setLoading(true);
        const [matchRes, projRes] = await Promise.all([
          findTeammatesApi(),
          api.get('/projects', { params: { page: 1, limit: 50 } }).catch(() => ({ data: { data: [] } })),
        ]);
        const filtered = (matchRes.suggestions || []).filter((tm) => !isSuperAdminUser(tm));
        setTeammates(filtered);

        const allProjects: any[] = Array.isArray(projRes.data?.data) ? projRes.data.data : [];
        const mine = allProjects.filter(
          (p) =>
            user?.id &&
            p.ownerId === user.id &&
            p.status !== 'COMPLETED' &&
            p.status !== 'ARCHIVED'
        );
        setOwnedProjects(mine);
        if (mine.length > 0) {
          setSelectedProjectId(mine[0].id);
        }
      } catch (err) {
        console.error('Failed to load teammate suggestions:', err);
        setToastMessage('Failed to load real teammates. Please try again later.');
        setToastType('error');
      } finally {
        setLoading(false);
      }
    }

    loadMatches();
  }, [user?.id]);

  const handleOpenInviteModal = (userId: string, name: string) => {
    if (ownedProjects.length === 0) return;
    setSelectedProjectId((prev) => prev || ownedProjects[0].id);
    setInviteTarget({ userId, name });
  };

  const handleConfirmInvite = async () => {
    if (!inviteTarget || !selectedProjectId) return;
    const targetProject = ownedProjects.find((p) => p.id === selectedProjectId);
    if (!targetProject) return;

    try {
      setInvitingId(inviteTarget.userId);
      let teamId = targetProject.team?.id;
      if (!teamId) {
        const { data: createdTeam } = await api.post('/teams', { projectId: targetProject.id });
        teamId = createdTeam.id;
        setOwnedProjects((prev) =>
          prev.map((p) => (p.id === targetProject.id ? { ...p, team: { id: teamId! } } : p))
        );
      }

      await api.post(`/teams/${teamId}/invite`, { userId: inviteTarget.userId });
      setToastType('success');
      setToastMessage(`Invitation sent to ${inviteTarget.name} for "${targetProject.title}"!`);
      setInviteTarget(null);
    } catch (err: any) {
      setToastType('error');
      setToastMessage(err.response?.data?.error || 'Could not send invitation.');
    } finally {
      setInvitingId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-[420px] rounded-3xl bg-white border border-slate-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (teammates.length === 0) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-2 shadow-2xs">
        <p className="text-base font-bold text-[#0B1F44]">No teammate matches found yet</p>
        <p className="text-xs text-slate-500">
          Add skills to your profile in Settings to get personalized team recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setToastMessage(null)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teammates.map((tm) => {
          const name = tm.name || tm.user_id;
          const spec = tm.specialization || 'Innovator';
          const bio = tm.bio;
          const level = tm.level !== undefined ? tm.level : 1;
          const scorePercent = Math.round((tm.compatibility_score || 0) * 100);

          return (
            <div
              key={tm.user_id}
              className="group rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              {/* Top Navy Header */}
              <div className="relative bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] px-5 pt-5 pb-11 text-white overflow-hidden">
                {/* Exact Co Hub Lion Watermark Signature */}
                <img
                  src="/lion-watermark.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute right-2 bottom-2 w-36 h-auto opacity-[0.16] pointer-events-none select-none"
                />

                {/* Top-right Specialization Pill */}
                <div className="flex justify-end mb-3 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#081632]/70 border border-white/20 text-[11px] font-semibold text-white backdrop-blur-xs">
                    <ShieldCheck size={12} className="text-amber-400 shrink-0" />
                    <span className="truncate max-w-[140px]">{spec}</span>
                  </span>
                </div>

                {/* Avatar + Name + Bio */}
                <div className="flex items-start gap-4 relative z-10">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-br from-blue-200 to-white/60 shadow-md">
                      {tm.avatarUrl ? (
                        <img
                          src={tm.avatarUrl}
                          alt={name}
                          className="w-full h-full rounded-full object-cover bg-[#081632]"
                        />
                      ) : (
                        <div className="w-full h-full rounded-full bg-[#0B1F44] flex items-center justify-center !text-white font-extrabold text-xl">
                          {name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <span
                      title={`Level ${level}`}
                      className="absolute -bottom-1.5 -right-2 px-1.5 py-0.5 rounded-full bg-[#0B1F44] border-2 border-white inline-flex items-center gap-0.5 text-white text-[10px] font-extrabold shadow-xs"
                    >
                      <Award size={11} className="text-amber-400 shrink-0" />
                      <span>{level}</span>
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="text-lg font-extrabold !text-white leading-snug line-clamp-1 font-display">
                      {name}
                    </h3>
                    <p className="text-xs text-blue-100/80 italic line-clamp-2 mt-1 leading-relaxed">
                      {bio ? `"${bio}"` : '"Collaborating on campus innovation projects."'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Curved White Body */}
              <div className="-mt-6 relative z-10 bg-white rounded-t-3xl p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  {/* Compatibility Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-500">Match Compatibility</span>
                      <span className="font-bold text-[#2563EB]">{scorePercent}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0B1F44] to-[#2563EB]"
                        style={{ width: `${Math.min(100, Math.max(0, scorePercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* Matching & Complementary Skills */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Skills Overview
                    </p>
                    <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                      {tm.matching_skills?.slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-blue-200/70 font-semibold text-[11px]"
                        >
                          {s}
                        </span>
                      ))}
                      {tm.complementary_skills?.user2_unique?.slice(0, 2).map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0B1F44] border border-slate-200/80 font-semibold text-[11px]"
                        >
                          +{s}
                        </span>
                      ))}
                      {(!tm.matching_skills?.length &&
                        !tm.complementary_skills?.user2_unique?.length) && (
                        <span className="text-xs text-slate-400 italic">
                          No skills listed yet
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100">
                  <Link
                    href={`/profile/${tm.user_id}`}
                    className="btn-secondary flex-1 py-2.5 px-3 text-xs font-semibold"
                  >
                    <span>Profile</span>
                    <ArrowRight size={13} />
                  </Link>
                  {ownedProjects.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleOpenInviteModal(tm.user_id, name)}
                      disabled={invitingId !== null}
                      className="btn-primary flex-1 py-2.5 px-3 text-xs font-semibold disabled:opacity-50"
                    >
                      <UserPlus size={13} />
                      <span>Invite</span>
                    </button>
                  ) : (
                    <Link
                      href={`/messages?dm=${encodeURIComponent(tm.user_id)}&name=${encodeURIComponent(name)}`}
                      className="btn-primary flex-1 py-2.5 px-3 text-xs font-semibold"
                    >
                      <MessageSquare size={13} />
                      <span>Message</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Project Selection Modal for Inviting */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <FolderKanban size={17} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0B1F44] font-display">
                    Invite to Project
                  </h3>
                  <p className="text-xs text-slate-500">
                    Choose which project to invite <strong>{inviteTarget.name}</strong> to join.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-[#0B1F44] hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F44] mb-1.5">
                Select Your Project
              </label>
              <CustomSelect
                value={selectedProjectId}
                onChange={setSelectedProjectId}
                placeholder="Select a project"
                options={ownedProjects.map((p) => ({
                  value: p.id,
                  label: p.title,
                }))}
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmInvite}
                disabled={invitingId !== null || !selectedProjectId}
                className="btn-primary px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {invitingId ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={13} />
                    <span>Send Invite</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
