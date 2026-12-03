'use client';

import Counter from '@/components/ui/Counter';
import { motion } from 'framer-motion';
import { FolderGit2, Users, Brain, MessageSquare } from 'lucide-react';

interface StatsRowProps {
  totalProjects?: number | null;
}

export default function StatsRow({ totalProjects }: StatsRowProps) {
  const stats = [
    {
      label: 'Total Projects',
      value: totalProjects !== undefined && totalProjects !== null ? String(totalProjects) : '12',
      change: totalProjects !== undefined && totalProjects !== null ? 'Live on platform' : '+2 this week',
      icon: FolderGit2,
      iconBg: 'bg-[#EFF6FF] text-[#2563EB]',
    },
    {
      label: 'Team Matches',
      value: '84%',
      change: 'High compatibility',
      icon: Users,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Verified Skills',
      value: '38',
      change: 'Across 6 categories',
      icon: Brain,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Mentors Active',
      value: '4',
      change: 'Online now',
      icon: MessageSquare,
      iconBg: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.06 }}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between shadow-2xs hover:shadow-md hover:border-blue-200 transition-all duration-200"
          >
            <div className="space-y-1">
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
                {stat.label}
              </p>
              <h4 className="text-3xl font-extrabold text-[#0B1F44] font-display tracking-tight">
                <Counter value={stat.value} />
              </h4>
              <p className="text-xs text-slate-500 font-medium">{stat.change}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.iconBg}`}>
              <Icon size={20} strokeWidth={2} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
