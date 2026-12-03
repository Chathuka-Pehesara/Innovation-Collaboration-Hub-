'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { searchStudents, Student } from '@/lib/api/profileApi';
import { useAuthStore } from '@/lib/authStore';
import {
  Crown,
  Trophy,
  Award,
  Zap,
  ArrowRight,
  Users,
  ShieldCheck,
} from 'lucide-react';

const SPECIALIZATION_FILTERS = ['All', 'AI', 'IT', 'Cybersecurity', 'Networking'];

function isSuperAdmin(student: Student): boolean {
  const spec = (student.specialization || '').toLowerCase();
  const name = (student.name || '').toLowerCase();
  return (
    spec.includes('super admin') ||
    name.includes('super admin') ||
    name.includes('system administration')
  );
}

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpec, setSelectedSpec] = useState('All');

  useEffect(() => {
    let active = true;
    const loadRankings = async () => {
      try {
        setLoading(true);
        const res = await searchStudents(undefined, undefined, 1, 50);
        if (!active) return;
        const ranked = [...(res.students || [])]
          .filter((s) => !isSuperAdmin(s))
          .sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setStudents(ranked);
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRankings();
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    if (selectedSpec === 'All') return students;
    return students.filter(
      (s) => (s.specialization || '').toLowerCase() === selectedSpec.toLowerCase()
    );
  }, [students, selectedSpec]);

  const topThree = filteredStudents.slice(0, 3);

  return (
    <div className="space-y-7 max-w-[1440px] mx-auto">
      {/* Dark-Navy Co Hub Hero Header */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-7 md:p-9 text-white shadow-md">
        <img
          src="/lion-watermark.png"
          alt=""
          aria-hidden="true"
          className="hidden sm:block absolute right-6 bottom-2 w-48 h-auto opacity-[0.14] pointer-events-none select-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-amber-300">
              <Trophy size={13} />
              <span>Campus Rankings</span>
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold !text-white tracking-tight font-display">
              Leaderboard
            </h1>
            <p className="text-blue-100/85 text-sm leading-relaxed">
              Top student innovators ranked by verified XP, level, and platform contributions.
            </p>
          </div>

          {/* Specialization Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATION_FILTERS.map((spec) => {
              const active = selectedSpec === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpec(spec)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B1F44] shadow-sm'
                      : 'bg-white/10 text-white border border-white/15 hover:bg-white/20'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-3xl bg-white border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white border border-slate-200/80 p-14 rounded-3xl text-center space-y-2 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <Users size={20} />
          </div>
          <p className="text-sm font-bold text-[#0B1F44]">No ranked innovators found</p>
          <p className="text-xs text-slate-500">
            Try selecting a different specialization filter above.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topThree.map((student, idx) => {
              const isFirst = idx === 0;
              const isCurrentUser = user?.id === student.id;

              return (
                <Link
                  key={student.id}
                  href={`/profile/${student.id}`}
                  className={`group relative rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-5 overflow-hidden ${
                    isFirst
                      ? 'bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#1D4ED8] !text-white shadow-lg hover:shadow-xl'
                      : 'bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-[#2563EB]/40'
                  }`}
                >
                  {isFirst && (
                    <img
                      src="/lion-watermark.png"
                      alt=""
                      aria-hidden="true"
                      className="absolute -right-3 -bottom-3 w-36 h-auto opacity-[0.12] pointer-events-none select-none"
                    />
                  )}

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative shrink-0">
                        {student.avatarUrl ? (
                          <img
                            src={student.avatarUrl}
                            alt={student.name}
                            className={`w-14 h-14 rounded-full object-cover border-2 ${
                              isFirst ? 'border-amber-300' : 'border-[#2563EB]/30'
                            }`}
                          />
                        ) : (
                          <div
                            className={`w-14 h-14 rounded-full flex items-center justify-center font-extrabold text-lg border-2 ${
                              isFirst
                                ? 'bg-white/15 border-amber-300 text-white'
                                : 'bg-[#0B1F44] border-slate-200 text-white'
                            }`}
                          >
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span
                          className={`absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-0.5 border-2 ${
                            isFirst
                              ? 'bg-amber-400 text-[#081632] border-[#0F295C]'
                              : 'bg-[#0B1F44] text-white border-white'
                          }`}
                        >
                          <Award size={10} />
                          {student.level || 1}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3
                            className={`text-base font-extrabold truncate font-display ${
                              isFirst ? '!text-white' : 'text-[#0B1F44]'
                            }`}
                          >
                            {student.name}
                          </h3>
                          {isCurrentUser && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2563EB] text-white shrink-0">
                              You
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5 ${
                            isFirst ? 'text-blue-200' : 'text-[#2563EB]'
                          }`}
                        >
                          <ShieldCheck size={12} />
                          {student.specialization || 'Student'}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-300/30'
                          : idx === 1
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {idx === 0 ? <Crown size={16} /> : `#${idx + 1}`}
                    </div>
                  </div>

                  <div
                    className={`relative z-10 pt-4 border-t flex items-center justify-between ${
                      isFirst ? 'border-white/15' : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Zap
                        size={15}
                        className={isFirst ? 'text-amber-300' : 'text-[#2563EB]'}
                      />
                      <span
                        className={`text-lg font-extrabold leading-none ${
                          isFirst ? '!text-white' : 'text-[#0B1F44]'
                        }`}
                      >
                        {(student.xp || 0).toLocaleString()} pts
                      </span>
                    </div>

                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isFirst
                          ? 'bg-white/15 text-white group-hover:bg-white group-hover:text-[#0B1F44]'
                          : 'bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#0B1F44] group-hover:text-white'
                      }`}
                    >
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </section>

          {/* Complete Rankings Table */}
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F44] font-display">
                All Ranked Innovators
              </h2>
              <span className="text-xs font-semibold text-slate-400">
                {filteredStudents.length} {filteredStudents.length === 1 ? 'member' : 'members'}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredStudents.map((student, idx) => {
                const isCurrentUser = user?.id === student.id;
                return (
                  <Link
                    key={student.id}
                    href={`/profile/${student.id}`}
                    className={`flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-[#F8FAFC] transition-colors group ${
                      isCurrentUser ? 'bg-[#EFF6FF]/45' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-7 text-center text-xs font-extrabold shrink-0 ${
                          idx === 0
                            ? 'text-amber-500'
                            : idx === 1
                            ? 'text-slate-500'
                            : idx === 2
                            ? 'text-amber-700'
                            : 'text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>

                      {student.avatarUrl ? (
                        <img
                          src={student.avatarUrl}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#0B1F44] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#0B1F44] group-hover:text-[#2563EB] transition-colors truncate">
                            {student.name}
                          </span>
                          {isCurrentUser && (
                            <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          {student.specialization || 'Student'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 md:gap-6 shrink-0">
                      <div className="hidden md:flex items-center gap-1.5">
                        {student.skills?.slice(0, 2).map((sk) => (
                          <span
                            key={sk.id}
                            className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold"
                          >
                            {sk.name}
                          </span>
                        ))}
                      </div>

                      <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-[#0B1F44] text-[11px] font-bold">
                        <Award size={12} className="text-[#2563EB]" />
                        Lvl {student.level || 1}
                      </span>

                      <span className="text-sm font-extrabold text-[#0B1F44] min-w-[72px] text-right">
                        {(student.xp || 0).toLocaleString()} pts
                      </span>

                      <ArrowRight
                        size={15}
                        className="text-slate-300 group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
