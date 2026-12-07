'use client';

import CoHubTierBadge, { SkillTierKey } from '@/components/ui/CoHubTierBadge';
import {
  Code2,
  Coffee,
  Terminal,
  Atom,
  Server,
  Cloud,
  Boxes,
  FileType2,
  Braces,
  GitBranch,
  Database,
  Flame,
  Share2,
  Palette,
  LayoutTemplate,
  Table2,
  Crown,
  Trophy,
  Shield,
  Medal,
  Compass,
} from 'lucide-react';

interface SkillBadgeProps {
  name: string;
  level?: string;
  score?: number;
  showXp?: boolean;
  className?: string;
}

const getSkillIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('platinum')) return Crown;
  if (n.includes('gold')) return Trophy;
  if (n.includes('silver')) return Shield;
  if (n.includes('bronze')) return Medal;
  if (n.includes('novice')) return Compass;
  if (n.includes('java') && !n.includes('javascript')) return Coffee;
  if (n.includes('python')) return Terminal;
  if (n.includes('react')) return Atom;
  if (n.includes('node')) return Server;
  if (n.includes('aws')) return Cloud;
  if (n.includes('docker')) return Boxes;
  if (n.includes('typescript')) return FileType2;
  if (n.includes('javascript') || n === 'js') return Braces;
  if (n.includes('html')) return LayoutTemplate;
  if (n.includes('css')) return Palette;
  if (n.includes('github') || n.includes('git')) return GitBranch;
  if (n.includes('sql')) return Table2;
  if (n.includes('mongo')) return Database;
  if (n.includes('firebase')) return Flame;
  if (n.includes('graphql')) return Share2;
  return Code2;
};

function getTierFromXp(xp: number): { key: SkillTierKey; label: string; pillClass: string } {
  if (xp >= 800) {
    return {
      key: 'platinum',
      label: 'Platinum',
      pillClass:
        'bg-[#0B1F44] text-blue-100 border-blue-400/40 group-hover:bg-[#1D4ED8] group-hover:text-white',
    };
  }
  if (xp >= 500) {
    return {
      key: 'gold',
      label: 'Gold',
      pillClass:
        'bg-amber-100 text-amber-800 border-amber-300/70 group-hover:bg-amber-400/20 group-hover:text-amber-200 group-hover:border-amber-300/40',
    };
  }
  if (xp >= 300) {
    return {
      key: 'silver',
      label: 'Silver',
      pillClass:
        'bg-slate-200/80 text-slate-700 border-slate-300 group-hover:bg-white/15 group-hover:text-slate-100 group-hover:border-white/25',
    };
  }
  if (xp >= 100) {
    return {
      key: 'bronze',
      label: 'Bronze',
      pillClass:
        'bg-orange-100 text-orange-800 border-orange-200 group-hover:bg-orange-400/20 group-hover:text-orange-200 group-hover:border-orange-300/40',
    };
  }
  return {
    key: 'novice',
    label: 'Novice',
    pillClass:
      'bg-[#EFF6FF] text-[#2563EB] border-blue-200/70 group-hover:bg-[#173063] group-hover:text-blue-100 group-hover:border-blue-400/30',
  };
}

export function SkillBadge({ name, score, showXp = true, className = '' }: SkillBadgeProps) {
  const SkillIcon = getSkillIcon(name);
  const hasScore = score !== undefined && score !== null;
  const tierInfo = hasScore ? getTierFromXp(score) : null;

  return (
    <div
      className={`group inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#0B1F44] border border-[#CBD5E1] hover:border-[#0B1F44] shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default ${className}`}
    >
      <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] group-hover:bg-[#2563EB] border border-blue-200/80 group-hover:border-[#3B82F6] text-[#2563EB] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
        <SkillIcon className="w-4 h-4" />
      </span>

      <div className="min-w-0">
        <span className="text-sm font-bold text-[#0B1F44] group-hover:text-white transition-colors truncate block">
          {name}
        </span>
        {showXp && hasScore && (
          <span className="text-[11px] font-semibold text-slate-500 group-hover:text-blue-200 transition-colors block leading-tight">
            {score} XP
          </span>
        )}
      </div>

      {tierInfo && (
        <div
          className="ml-auto flex items-center shrink-0"
          title={`${tierInfo.label} Tier (${score} XP)`}
        >
          <CoHubTierBadge tier={tierInfo.key} size={40} />
        </div>
      )}
    </div>
  );
}
