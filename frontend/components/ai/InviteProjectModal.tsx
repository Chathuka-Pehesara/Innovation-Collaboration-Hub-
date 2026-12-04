'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import CustomSelect from '../ui/CustomSelect';
import { FolderKanban, Loader2, UserPlus, X } from 'lucide-react';

export interface OwnedProject {
  id: string;
  title: string;
  status: string;
  team?: { id: string } | null;
}

export async function fetchOwnedActiveProjects(userId?: string): Promise<OwnedProject[]> {
  if (!userId) return [];
  try {
    const { data } = await api.get('/projects', { params: { page: 1, limit: 50 } });
    const allProjects: any[] = Array.isArray(data?.data) ? data.data : [];
    return allProjects.filter(
      (p) =>
        p.ownerId === userId &&
        p.status !== 'COMPLETED' &&
        p.status !== 'ARCHIVED'
    );
  } catch {
    return [];
  }
}

interface InviteProjectModalProps {
  target: { userId: string; name: string } | null;
  ownedProjects: OwnedProject[];
  onClose: () => void;
  onTeamCreated?: (projectId: string, teamId: string) => void;
  onResult: (type: 'success' | 'error', message: string) => void;
}

export default function InviteProjectModal({
  target,
  ownedProjects,
  onClose,
  onTeamCreated,
  onResult,
}: InviteProjectModalProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (ownedProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(ownedProjects[0].id);
    }
  }, [ownedProjects, selectedProjectId]);

  if (!target) return null;

  const handleConfirmInvite = async () => {
    if (!selectedProjectId) return;
    const project = ownedProjects.find((p) => p.id === selectedProjectId);
    if (!project) return;

    try {
      setSending(true);
      let teamId = project.team?.id;
      if (!teamId) {
        const { data: createdTeam } = await api.post('/teams', { projectId: project.id });
        teamId = createdTeam.id;
        onTeamCreated?.(project.id, teamId!);
      }

      await api.post(`/teams/${teamId}/invite`, { userId: target.userId });
      onResult('success', `Invitation sent to ${target.name} for "${project.title}"!`);
      onClose();
    } catch (err: any) {
      onResult('error', err.response?.data?.error || 'Could not send invitation.');
    } finally {
      setSending(false);
    }
  };

  return (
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
                Choose which project to invite <strong>{target.name}</strong> to join.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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
            onClick={onClose}
            className="btn-secondary px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmInvite}
            disabled={sending || !selectedProjectId}
            className="btn-primary px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {sending ? (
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
  );
}
