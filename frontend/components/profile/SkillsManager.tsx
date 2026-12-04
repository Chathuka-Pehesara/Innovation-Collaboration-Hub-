/**
 * @file        SkillsManager.tsx
 * @owner       IT Team
 * @description Skills manager component - add, edit, and remove skills with proficiency levels
 * @depends     React, profileApi
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Skill, getProfileSkills, removeSkill } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import QuizModal from './QuizModal';
import { SkillBadge } from './SkillBadge';
import {
  Search,
  ClipboardCheck,
  Code2,
  Lightbulb,
  X,
  Crown,
  Trophy,
  Shield,
  Medal,
  Compass,
} from 'lucide-react';

interface SkillsManagerProps {
  userId: string;
  onSkillsUpdate?: (skills: Skill[]) => void;
}

const TIER_SHOWCASE = [
  {
    name: 'Platinum',
    xp: '100 XP',
    Icon: Crown,
    card: 'bg-gradient-to-br from-[#081632] to-[#1D4ED8] !text-white border-2 border-[#3B82F6]/60 shadow-sm',
    iconWrap: 'bg-[#173063] text-amber-300 border border-white/15',
    sub: 'text-blue-200',
  },
  {
    name: 'Gold',
    xp: '75+ XP',
    Icon: Trophy,
    card: 'bg-[#FFFBEB] text-[#0B1F44] border-2 border-[#F59E0B]/45 shadow-2xs',
    iconWrap: 'bg-[#FEF3C7] text-amber-700 border border-[#F59E0B]/30',
    sub: 'text-amber-700',
  },
  {
    name: 'Silver',
    xp: '50+ XP',
    Icon: Shield,
    card: 'bg-[#F8FAFC] text-[#0B1F44] border-2 border-[#94A3B8]/55 shadow-2xs',
    iconWrap: 'bg-[#E2E8F0]/70 text-[#0B1F44] border border-[#94A3B8]/40',
    sub: 'text-slate-600',
  },
  {
    name: 'Bronze',
    xp: '25+ XP',
    Icon: Medal,
    card: 'bg-[#EFF6FF] text-[#0B1F44] border-2 border-[#2563EB]/40 shadow-2xs',
    iconWrap: 'bg-[#DBEAFE] text-[#2563EB] border border-[#2563EB]/25',
    sub: 'text-[#2563EB]',
  },
  {
    name: 'Novice',
    xp: 'Starter',
    Icon: Compass,
    card: 'bg-white text-[#0B1F44] border-2 border-[#CBD5E1] shadow-2xs',
    iconWrap: 'bg-[#F1F5F9] text-slate-600 border border-[#CBD5E1]',
    sub: 'text-slate-500',
  },
];

export default function SkillsManager({ userId, onSkillsUpdate }: SkillsManagerProps) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [skillName, setSkillName] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [showSupportedSkills, setShowSupportedSkills] = useState(false);

  const commonSkills = [
    'React',
    'Node.js',
    'TypeScript',
    'Python',
    'JavaScript',
    'Java',
    'SQL',
    'MongoDB',
    'Firebase',
    'AWS',
    'Docker',
    'Git',
    'GitHub',
    'GraphQL',
    'HTML',
    'CSS',
  ];

  useEffect(() => {
    fetchSkills();
  }, [userId]);

  const fetchSkills = async () => {
    setIsLoading(true);
    try {
      const data = await getProfileSkills(userId);
      setSkills(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch skills', type: 'error' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkillNameChange = (value: string) => {
    setSkillName(value);
    if (value.length > 0) {
      const filtered = commonSkills.filter(
        (skill) =>
          skill.toLowerCase().includes(value.toLowerCase()) &&
          !skills.find((s) => s.name === skill)
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSkillName(suggestion);
    setShowSuggestions(false);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!skillName.trim()) {
      setToast({ message: 'Please enter a skill name', type: 'error' });
      return;
    }

    if (skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
      setToast({ message: 'This skill is already added', type: 'error' });
      return;
    }

    setIsQuizOpen(true);
  };

  const handleQuizSuccess = (skill: any, xpEarned: number) => {
    setIsQuizOpen(false);

    const newSkill = {
      id: skill.id,
      name: skill.name,
      level: 'Beginner',
      score: xpEarned,
    };

    const updatedSkills = [...skills, newSkill];
    setSkills(updatedSkills);
    setSkillName('');
    setSuggestions([]);
    setShowSuggestions(false);
    setToast({
      message:
        xpEarned > 0
          ? `Skill verified! +${xpEarned} XP awarded. Join projects using ${skill.name} to earn +5 XP!`
          : `Skill restored to your profile! Join projects using ${skill.name} to earn +5 XP.`,
      type: 'success',
    });
    onSkillsUpdate?.(updatedSkills);
  };

  const handleRemoveSkill = async (skillId: string) => {
    try {
      await removeSkill(userId, skillId);
      const updatedSkills = skills.filter((s) => s.id !== skillId);
      setSkills(updatedSkills);
      setToast({ message: 'Skill removed', type: 'success' });
      onSkillsUpdate?.(updatedSkills);
    } catch (error) {
      setToast({ message: 'Failed to remove skill', type: 'error' });
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
        <div className="animate-pulse space-y-4">
          <div className="h-5 bg-slate-200 rounded w-1/4" />
          <div className="h-14 bg-slate-100 rounded-2xl" />
          <div className="h-28 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Code2 size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0B1F44] font-display">
              Skills &amp; Assessments
            </h2>
            <p className="text-xs text-slate-500">
              Verify your technical expertise through short skill assessments.
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-bold">
          {skills.length} Verified
        </span>
      </div>

      {/* Add Skill Search + CTA Bar */}
      <form
        onSubmit={handleAddSkill}
        className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80"
      >
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Add &amp; Verify a Skill
        </label>
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={skillName}
              onChange={(e) => handleSkillNameChange(e.target.value)}
              placeholder="Search or type a skill (e.g., React, Python, SQL)..."
              className="w-full glass-input pl-10 pr-4 py-3 text-sm"
            />

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-xl z-20 p-1.5 max-h-56 overflow-y-auto">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSelectSuggestion(suggestion)}
                    className="w-full text-left px-3.5 py-2 rounded-xl text-sm font-semibold text-[#0B1F44] hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={!skillName.trim()}
            className="px-6 py-3 rounded-full text-xs md:text-sm font-semibold flex items-center justify-center gap-2 shrink-0 transition-all cursor-pointer bg-[#0B1F44] hover:bg-[#16336B] text-white shadow-sm hover:-translate-y-0.5 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <ClipboardCheck size={16} />
            <span>Take Skill Assessment</span>
          </button>
        </div>
      </form>

      {/* Tiers Legend / Supported Skills */}
      <div className="p-5 rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#0B1F44] font-display">
            {showSupportedSkills
              ? 'Supported Assessment Skills (click to select)'
              : 'Skill Tiers Showcase (Max 100 XP)'}
          </h3>
          <button
            type="button"
            onClick={() => setShowSupportedSkills(!showSupportedSkills)}
            className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EFF6FF] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0B1F44] hover:text-[#2563EB] transition-all cursor-pointer shadow-2xs"
          >
            {showSupportedSkills ? 'View Tier Badges' : 'View Supported Skills'}
          </button>
        </div>

        {showSupportedSkills ? (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {commonSkills.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSkillName(s);
                  setShowSuggestions(false);
                }}
                className="cursor-pointer text-left"
              >
                <SkillBadge name={s} />
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TIER_SHOWCASE.map((tier) => {
              const TierIcon = tier.Icon;
              return (
                <div
                  key={tier.name}
                  className={`rounded-2xl border p-3.5 flex items-center gap-3 shadow-2xs ${tier.card}`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tier.iconWrap}`}
                  >
                    <TierIcon size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold truncate">{tier.name}</p>
                    <p className={`text-[10px] font-semibold ${tier.sub}`}>{tier.xp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User's Verified Skills */}
      {skills.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Your Verified Skills
          </h3>
          <div className="flex flex-wrap gap-3">
            {skills.map((skill) => (
              <div key={skill.id} className="relative group">
                <SkillBadge name={skill.name} level={skill.level} score={skill.score} />
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill.id)}
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white border border-rose-200 text-rose-500 hover:bg-rose-500 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm cursor-pointer"
                  title="Remove skill"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 text-slate-500 text-sm bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
          No skills added yet. Search for a skill above and take a quick assessment!
        </div>
      )}

      {/* Tip Banner */}
      <div className="flex items-center gap-2.5 text-xs text-[#0B1F44] font-medium bg-[#EFF6FF]/70 px-4 py-3 rounded-2xl border border-blue-200/70">
        <Lightbulb size={15} className="text-[#2563EB] shrink-0" />
        <span>
          Pass skill assessments to upgrade your tier — each passed test grants up to 50 XP.
        </span>
      </div>

      {isQuizOpen && (
        <QuizModal
          skillName={skillName.trim()}
          onClose={() => setIsQuizOpen(false)}
          onSuccess={handleQuizSuccess}
        />
      )}
    </div>
  );
}
