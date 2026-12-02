'use client';

import React from 'react';
import Image from 'next/image';
import { Award } from 'lucide-react';

export interface Contributor {
  id: string;
  name: string;
  role: string;
  description: string;
  avatarUrl?: string;
  isLead?: boolean;
  department: string;
}

interface ContributorCardProps {
  contributor: Contributor;
}

export default function ContributorCard({ contributor }: ContributorCardProps) {
  const avatar = contributor.avatarUrl || null;
  const initials = contributor.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  return (
    <div className="group rounded-2xl bg-white border border-slate-200/80 hover:border-[#2563EB]/40 p-5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-4">
      {/* Profile Image / Avatar */}
      <div className="relative shrink-0">
        <div
          className={`relative w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center border ${
            contributor.isLead
              ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
              : 'bg-[#EFF6FF] border-blue-200/80 text-[#0B1F44]'
          }`}
        >
          {avatar ? (
            <Image
              src={avatar}
              alt={contributor.name}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <span className="text-base font-extrabold">{initials || 'C'}</span>
          )}
        </div>

        {contributor.isLead && (
          <span
            title="Team Lead"
            className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#0B1F44] border-2 border-white flex items-center justify-center text-amber-400 shadow-xs"
          >
            <Award size={12} />
          </span>
        )}
      </div>

      {/* Name + Department + Subtle Lead Pill */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-[15px] text-[#0B1F44] group-hover:text-[#2563EB] transition-colors truncate">
            {contributor.name}
          </h3>
          {contributor.isLead && (
            <span className="px-2 py-0.5 rounded-full bg-[#0B1F44] text-white text-[10px] font-bold shrink-0">
              Lead
            </span>
          )}
        </div>
        <p className="text-xs font-medium text-slate-500 truncate">
          {contributor.department}
        </p>
      </div>
    </div>
  );
}
