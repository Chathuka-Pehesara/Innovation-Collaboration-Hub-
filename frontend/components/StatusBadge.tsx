const statusColors: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200/90',
  OPEN: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  IN_PROGRESS: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ARCHIVED: 'bg-slate-100 text-slate-500 border-slate-200',
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase().replace(/\s+/g, '_');
  const colorClass = statusColors[normalizedStatus] || statusColors.DRAFT;
  const label =
    normalizedStatus === 'IN_PROGRESS'
      ? 'Open / In Progress'
      : normalizedStatus.replace('_', ' ');

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide border ${colorClass} ${className}`}
    >
      {label}
    </span>
  );
}
