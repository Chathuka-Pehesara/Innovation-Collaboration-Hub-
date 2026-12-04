'use client';

import { useEffect, useState } from 'react';
import AIMatchPanel from '@/components/ai/AIMatchPanel';
import StudentSearchPage from '@/components/profile/StudentSearchPage';
import { Sparkles, Users } from 'lucide-react';

type MatchTab = 'ai' | 'directory';

export default function MatchPage() {
  const [activeTab, setActiveTab] = useState<MatchTab>('ai');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'directory') {
        setActiveTab('directory');
      }
    }
  }, []);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold text-[#0B1F44] tracking-tight font-display">
            Team Matching
          </h1>
          <p className="text-slate-500 text-sm">
            Discover AI-recommended teammates or search students by name and skill in one place.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs self-start gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'ai'
                ? 'bg-[#0B1F44] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F44] hover:bg-slate-50'
            }`}
          >
            <Sparkles size={14} />
            <span>AI Matches</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'directory'
                ? 'bg-[#0B1F44] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#0B1F44] hover:bg-slate-50'
            }`}
          >
            <Users size={14} />
            <span>Search Students</span>
          </button>
        </div>
      </div>

      {activeTab === 'ai' ? <AIMatchPanel /> : <StudentSearchPage embedded />}
    </div>
  );
}
