'use client';

import Counter from '@/components/ui/Counter';
import { motion } from 'framer-motion';
import { FolderGit2, Users, Brain, MessageSquare } from 'lucide-react';

export default function StatsRow() {
  const stats = [
    { label: 'Total Projects', value: '12', change: '+2 this week', icon: FolderGit2, accent: 'text-[var(--accent-primary)]' },
    { label: 'Team Matches', value: '84%', change: 'High compatibility', icon: Users, accent: 'text-emerald-500' },
    { label: 'Verified Skills', value: '38', change: 'Across 6 categories', icon: Brain, accent: 'text-blue-500' },
    { label: 'Mentors Active', value: '4', change: 'Online now', icon: MessageSquare, accent: 'text-[var(--accent-secondary)]' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <motion.div 
            key={idx} 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: idx * 0.1, type: "spring" }}
            className="glass-card p-6 flex items-center justify-between group spotlight-card cursor-default overflow-hidden border border-[var(--border-color)]"
          >
            <div className="space-y-1 relative z-10">
              <p className="text-[var(--text-secondary)] text-[11px] font-mono font-semibold uppercase tracking-wider">{stat.label}</p>
              <h4 className="text-4xl font-extrabold text-[var(--text-primary)] font-display tracking-tight drop-shadow-xs">
                <Counter value={stat.value} />
              </h4>
              <p className="text-xs text-[var(--text-secondary)]/80 font-mono mt-2 group-hover:text-[var(--text-primary)] transition-colors">{stat.change}</p>
            </div>
            <div className={`p-3 rounded-lg border border-[var(--border-color)] bg-[var(--surface-elevated)]/50 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 relative z-10 ${stat.accent}`}>
              <Icon size={24} className="stroke-[1.75]" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
