/**
 * @file        StudentSearchPage.tsx
 * @owner       IT Team
 * @description Student search page - find students by name or skill
 * @depends     React, Next.js, profileApi
 */

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { searchStudents, Student } from '@/lib/api/profileApi';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import EmptyState from '@/components/EmptyState';
import CustomSelect from '@/components/ui/CustomSelect';
import { Search, ArrowRight, Users } from 'lucide-react';

const SKILL_OPTIONS = [
  { value: '', label: 'All Skills' },
  { value: 'React', label: 'React' },
  { value: 'Node.js', label: 'Node.js' },
  { value: 'TypeScript', label: 'TypeScript' },
  { value: 'Python', label: 'Python' },
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'Java', label: 'Java' },
  { value: 'SQL', label: 'SQL' },
  { value: 'MongoDB', label: 'MongoDB' },
  { value: 'AWS', label: 'AWS' },
  { value: 'Docker', label: 'Docker' },
  { value: 'Machine Learning', label: 'Machine Learning' },
];

interface StudentSearchPageProps {
  embedded?: boolean;
}

export default function StudentSearchPage({ embedded = false }: StudentSearchPageProps) {
  const [query, setQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });

  const handleSearch = useCallback(async (page = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await searchStudents(query, skillFilter, page, 12);
      const filteredStudents = (result.students || []).filter((s) => {
        const name = (s.name || '').toLowerCase();
        const spec = (s.specialization || '').toLowerCase();
        return (
          !name.includes('super admin') &&
          !name.includes('system administration') &&
          !spec.includes('super admin')
        );
      });
      setStudents(filteredStudents);
      setPagination(result.pagination);
    } catch (err) {
      setError('Failed to search students');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [query, skillFilter]);

  useEffect(() => {
    handleSearch(1);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch(1);
    }
  };

  return (
    <div className="space-y-6 fade-in-up">
      {!embedded && (
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold text-[#0B1F44] tracking-tight font-display">
            Find Students
          </h1>
          <p className="text-slate-500 text-sm">
            Search for students by name or skill to find collaboration partners
          </p>
        </div>
      )}

      {/* Search Filter Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Name Search */}
          <div className="md:col-span-5 flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-[#0B1F44]">Student Name</label>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search by name..."
                className="w-full glass-input pl-10 pr-4 py-3 text-sm"
              />
            </div>
          </div>

          {/* Skill Filter */}
          <div className="md:col-span-4 flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-[#0B1F44]">Skill Filter</label>
            <CustomSelect
              value={skillFilter}
              onChange={setSkillFilter}
              placeholder="All Skills"
              options={SKILL_OPTIONS}
            />
          </div>

          {/* Search Button */}
          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => handleSearch(1)}
              disabled={isLoading}
              className="btn-primary w-full py-3 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <Search size={15} />
              <span>{isLoading ? 'Searching...' : 'Search'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {error && <EmptyState message={error} />}

      {isLoading && <LoadingSkeleton />}

      {!isLoading && students.length === 0 && (
        <EmptyState message="No students found. Try different search criteria." />
      )}

      {!isLoading && students.length > 0 && (
        <div className="space-y-4">
          <div className="text-slate-500 text-sm font-medium">
            Found <strong className="text-[#0B1F44]">{pagination.total}</strong> student{pagination.total !== 1 ? 's' : ''}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((student) => (
              <div
                key={student.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Banner */}
                  <div className="h-20 bg-gradient-to-r from-[#081632] via-[#0F295C] to-[#1D4ED8] relative">
                    <div className="absolute -bottom-6 left-5 shadow-md rounded-xl">
                      {student.avatarUrl ? (
                        <Image
                          src={student.avatarUrl}
                          alt={student.name}
                          width={56}
                          height={56}
                          className="rounded-xl border-4 border-white object-cover bg-white"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl border-4 border-white bg-[#0B1F44] text-white font-bold text-lg flex items-center justify-center">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="pt-9 p-5 space-y-4">
                    <div>
                      <h3 className="font-bold text-lg text-[#0B1F44] leading-tight">
                        {student.name}
                      </h3>
                      <p className="text-xs text-[#2563EB] font-semibold uppercase tracking-wider mt-1">
                        {student.specialization || 'Student'}
                      </p>
                    </div>

                    {student.bio && (
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {student.bio}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-2.5 text-center">
                        <p className="font-bold text-[#0B1F44] text-base">{student.xp}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wide">
                          XP
                        </p>
                      </div>
                      <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-2.5 text-center">
                        <p className="font-bold text-[#2563EB] text-base">{student.availableHours}h</p>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wide">
                          Hours / Wk
                        </p>
                      </div>
                    </div>

                    {/* Skills */}
                    {student.skills && student.skills.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                          Top Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {student.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill.id}
                              className="text-[11px] bg-[#EFF6FF] text-[#2563EB] border border-blue-200/70 px-2.5 py-0.5 rounded-full font-semibold"
                            >
                              {skill.name}
                            </span>
                          ))}
                          {student.skills.length > 3 && (
                            <span className="text-[11px] text-slate-400 self-center ml-1 font-medium">
                              +{student.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <Link
                    href={`/profile/${student.id}`}
                    className="btn-primary w-full py-2.5 text-xs font-semibold"
                  >
                    <span>View Profile</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => handleSearch(Math.max(1, pagination.page - 1))}
                disabled={pagination.page === 1}
                className="btn-secondary px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Previous
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }).map((_, i) => {
                  const page = pagination.page + i - 2;
                  if (page < 1 || page > pagination.totalPages) return null;
                  return (
                    <button
                      key={page}
                      onClick={() => handleSearch(page)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                        page === pagination.page
                          ? 'bg-[#0B1F44] text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-[#0B1F44] hover:border-[#2563EB] hover:text-[#2563EB]'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => handleSearch(Math.min(pagination.totalPages, pagination.page + 1))}
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {!isLoading && students.length === 0 && !query && !skillFilter && (
        <div className="text-center py-14 bg-white border border-slate-200/80 rounded-3xl shadow-2xs space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <Users size={20} />
          </div>
          <p className="text-[#0B1F44] text-sm font-semibold">Search for collaborators</p>
          <p className="text-slate-500 text-xs">
            Enter a student name or pick a skill filter above to find partners.
          </p>
        </div>
      )}
    </div>
  );
}
