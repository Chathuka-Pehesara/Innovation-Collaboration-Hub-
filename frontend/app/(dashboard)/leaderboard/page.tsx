'use client';

export default function LeaderboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-[#0B1F44] tracking-tight">Leaderboard</h1>
        <p className="text-slate-600 text-sm">Top contributors and innovators on campus.</p>
      </div>
      <div className="bg-white border border-slate-200/80 p-12 rounded-2xl text-center text-slate-500 text-sm shadow-2xs">
        Leaderboard ranking will appear here.
      </div>
    </div>
  );
}
