const statusColors: Record<string, string> = {
  DRAFT: 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700',
  OPEN: 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-600/30',
  IN_PROGRESS: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-600/30',
  COMPLETED: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-600/30',
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase().replace(' ', '_');
  const colorClass = statusColors[normalizedStatus] || statusColors.DRAFT;
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${colorClass} ${className}`}>
      {status.replace('_', ' ')}
    </span>
  );
}
