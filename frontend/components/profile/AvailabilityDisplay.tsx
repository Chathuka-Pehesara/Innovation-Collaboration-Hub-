'use client';

interface AvailabilityDisplayProps {
  hours: number;
  days?: string[] | null;
}

export function AvailabilityDisplay({ hours, days }: AvailabilityDisplayProps) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
      <div>
        <p className="text-xs text-gray-400">Weekly Commitment</p>
        <p className="text-sm font-bold text-white mt-0.5">{hours > 0 ? `${hours} hours per week` : 'No weekly hours specified'}</p>
      </div>
      {days && days.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-1.5">Available Days</p>
          <div className="flex flex-wrap gap-1.5">
            {days.map((day) => (
              <span key={day} className="text-[10px] font-mono font-medium bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 px-2 py-0.5 rounded uppercase tracking-wider">
                {day}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
