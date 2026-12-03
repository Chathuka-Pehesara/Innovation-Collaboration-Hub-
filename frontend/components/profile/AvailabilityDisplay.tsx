'use client';

interface AvailabilityDisplayProps {
  hours: number;
  days?: string[] | null;
}

export function AvailabilityDisplay({ hours, days }: AvailabilityDisplayProps) {
  return (
    <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-4 space-y-3">
      <div>
        <p className="text-xs font-medium text-slate-500">Weekly Commitment</p>
        <p className="text-sm font-bold text-[#0B1F44] mt-0.5">
          {hours > 0 ? `${hours} hours per week` : 'No weekly hours specified'}
        </p>
      </div>
      {days && days.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1.5">Available Days</p>
          <div className="flex flex-wrap gap-1.5">
            {days.map((day) => (
              <span
                key={day}
                className="text-[11px] font-semibold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 px-2.5 py-0.5 rounded-full"
              >
                {day}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
