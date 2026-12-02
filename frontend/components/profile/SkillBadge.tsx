'use client';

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

export function SkillBadge({ name, level, score, className = '' }: SkillBadgeProps) {
  const SkillIcon = getSkillIcon(name);

  const getTierLabel = (xp: number) => {
    if (xp >= 100) return 'Platinum';
    if (xp >= 75) return 'Gold';
    if (xp >= 50) return 'Silver';
    if (xp >= 25) return 'Bronze';
    return null;
  };

  const badgeLabel = score !== undefined ? getTierLabel(score) : level || null;

  return (
    <div
      className={`group inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#0B1F44] border border-[#CBD5E1] hover:border-[#0B1F44] shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default ${className}`}
    >
      <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] group-hover:bg-[#2563EB] border border-blue-200/80 group-hover:border-[#3B82F6] text-[#2563EB] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
        <SkillIcon className="w-4 h-4" />
      </span>

      <span className="text-sm font-bold text-[#0B1F44] group-hover:text-white transition-colors truncate">
        {name}
      </span>

      {badgeLabel && (
        <span className="ml-auto text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] group-hover:bg-[#173063] border border-blue-200/70 group-hover:border-blue-400/30 text-[#2563EB] group-hover:text-blue-100 transition-colors shrink-0">
          {badgeLabel}
        </span>
      )}
    </div>
  );
}
