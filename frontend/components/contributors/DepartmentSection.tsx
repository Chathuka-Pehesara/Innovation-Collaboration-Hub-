'use client';

import React from 'react';
import ContributorCard, { Contributor } from './ContributorCard';

interface DepartmentSectionProps {
  id: string;
  badge: string;
  name: string;
  leader: Contributor;
  members: Contributor[];
  badgeBgColor?: string;
  badgeTextColor?: string;
}

export default function DepartmentSection({
  id,
  badge,
  name,
  leader,
  members,
}: DepartmentSectionProps) {
  const allContributors = [...(leader ? [leader] : []), ...members];

  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      {/* Department Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80">
            {badge}
          </span>
          <h2 className="text-xl font-extrabold tracking-tight text-[#0B1F44] font-display">
            {name}
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-500 shadow-2xs">
          {allContributors.length} contributor{allContributors.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Unified Balanced Grid: Lead & Team Members Together */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allContributors.map((person) => (
          <ContributorCard key={person.id} contributor={person} />
        ))}
      </div>
    </section>
  );
}
