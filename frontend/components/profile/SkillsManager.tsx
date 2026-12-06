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
import CoHubXpIcon from '@/components/ui/CoHubXpIcon';
import CoHubTierBadge, { SkillTierKey } from '@/components/ui/CoHubTierBadge';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ClipboardCheck,
  Code2,
  Lightbulb,
  X,
  Users,
  CheckSquare,
  FolderCheck,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';

interface SkillsManagerProps {
  userId: string;
  onSkillsUpdate?: (skills: Skill[]) => void;
}

const TIER_SHOWCASE: Array<{
  tier: SkillTierKey;
  rank: string;
  name: string;
  xp: string;
  card: string;
  xpPill: string;
  titleColor: string;
  rankColor: string;
}> = [
  {
    tier: 'platinum',
    rank: 'Tier V',
    name: 'Platinum',
    xp: '800+ XP',
    card: 'bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#1D4ED8] !text-white border-2 border-[#60A5FA]/60 shadow-md',
    xpPill: 'bg-white/15 text-blue-100 border border-white/25',
    titleColor: '!text-white',
    rankColor: 'text-amber-300',
  },
  {
    tier: 'gold',
    rank: 'Tier IV',
    name: 'Gold',
    xp: '500+ XP',
    card: 'bg-gradient-to-b from-[#FFFBEB] to-white text-[#0B1F44] border-2 border-amber-400/60 shadow-xs',
    xpPill: 'bg-amber-100 text-amber-800 border border-amber-200',
    titleColor: 'text-[#0B1F44]',
    rankColor: 'text-amber-700',
  },
  {
    tier: 'silver',
    rank: 'Tier III',
    name: 'Silver',
    xp: '300+ XP',
    card: 'bg-gradient-to-b from-slate-50 to-white text-[#0B1F44] border-2 border-slate-300/90 shadow-xs',
    xpPill: 'bg-slate-200/80 text-slate-700 border border-slate-300',
    titleColor: 'text-[#0B1F44]',
    rankColor: 'text-slate-500',
  },
  {
    tier: 'bronze',
    rank: 'Tier II',
    name: 'Bronze',
    xp: '100+ XP',
    card: 'bg-gradient-to-b from-orange-50/60 to-white text-[#0B1F44] border-2 border-orange-300/70 shadow-xs',
    xpPill: 'bg-orange-100 text-orange-800 border border-orange-200',
    titleColor: 'text-[#0B1F44]',
    rankColor: 'text-orange-700',
  },
  {
    tier: 'novice',
    rank: 'Tier I',
    name: 'Novice',
    xp: '10+ XP',
    card: 'bg-white text-[#0B1F44] border-2 border-slate-200/90 shadow-2xs',
    xpPill: 'bg-slate-100 text-slate-600 border border-slate-200',
    titleColor: 'text-[#0B1F44]',
    rankColor: 'text-slate-400',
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
  const [showXpGuide, setShowXpGuide] = useState(false);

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
              : 'Skill Tiers Showcase (10 – 800+ XP)'}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowXpGuide(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B1F44] hover:bg-[#16336B] text-white text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            >
              <CoHubXpIcon size={14} className="text-amber-300" />
              <span>How to Earn Skill XP</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSupportedSkills(!showSupportedSkills)}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EFF6FF] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0B1F44] hover:text-[#2563EB] transition-all cursor-pointer shadow-2xs"
            >
              {showSupportedSkills ? 'View Tier Badges' : 'View Supported Skills'}
            </button>
          </div>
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
            {TIER_SHOWCASE.map((item) => (
              <div
                key={item.name}
                className={`group relative overflow-hidden rounded-2xl p-4 flex flex-col items-center text-center gap-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${item.card}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
                <span className={`text-[10px] font-extrabold uppercase tracking-widest ${item.rankColor}`}>
                  {item.rank}
                </span>
                <CoHubTierBadge tier={item.tier} size={50} />
                <div className="space-y-1">
                  <p className={`text-sm font-extrabold font-display leading-none ${item.titleColor}`}>
                    {item.name}
                  </p>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${item.xpPill}`}>
                    {item.xp}
                  </span>
                </div>
              </div>
            ))}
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
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#0B1F44] font-medium bg-[#EFF6FF]/70 px-4 py-3 rounded-2xl border border-blue-200/70">
        <div className="flex items-center gap-2.5">
          <Lightbulb size={15} className="text-[#2563EB] shrink-0" />
          <span>
            Each skill starts with a one-time <strong>+10 XP</strong> entry test. Grow your skill XP fairly by joining projects, completing tasks, and finishing builds!
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowXpGuide(true)}
          className="text-[#2563EB] font-bold hover:underline underline-offset-4 cursor-pointer shrink-0"
        >
          View XP Rules →
        </button>
      </div>

      {isQuizOpen && (
        <QuizModal
          skillName={skillName.trim()}
          onClose={() => setIsQuizOpen(false)}
          onSuccess={handleQuizSuccess}
        />
      )}

      {/* Creative Skill XP Guide Modal */}
      <AnimatePresence>
        {showXpGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowXpGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081632]/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-slate-200/90 shadow-2xl"
            >
              {/* Dark-Navy Co Hub Header */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-6 text-white">
                <img
                  src="/lion-watermark.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute right-6 -bottom-4 w-32 h-auto opacity-[0.12] pointer-events-none select-none"
                />
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                      <CoHubXpIcon size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-blue-200">
                        Co Hub Progression Guide
                      </span>
                      <h3 className="text-xl font-extrabold !text-white font-display">
                        How to Earn More Skill XP
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowXpGuide(false)}
                    className="p-2 rounded-xl text-blue-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Rules Cards */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      title: '1. Entry Skill Verification',
                      xp: '+10 XP',
                      desc: 'Pass a one-time assessment to verify and add a skill to your profile.',
                      Icon: ClipboardCheck,
                      badge: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
                    },
                    {
                      title: '2. Join a Project Team',
                      xp: '+5 XP / skill',
                      desc: 'Earn +5 XP for each of your verified skills that matches the project’s required skills.',
                      Icon: Users,
                      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    },
                    {
                      title: '3. Complete Kanban Tasks',
                      xp: '+5 XP / skill',
                      desc: 'When your assigned project task is marked Done, matching project skills gain +5 XP.',
                      Icon: CheckSquare,
                      badge: 'bg-sky-50 text-sky-700 border-sky-200',
                    },
                    {
                      title: '4. Complete a Project',
                      xp: '+15 XP / skill',
                      desc: 'When the owner marks a project Completed, active members earn +15 XP per matching skill.',
                      Icon: FolderCheck,
                      badge: 'bg-amber-50 text-amber-800 border-amber-200',
                    },
                  ].map((rule) => {
                    const Icon = rule.Icon;
                    return (
                      <div
                        key={rule.title}
                        className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-2 hover:border-[#2563EB]/40 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 text-[#0B1F44] flex items-center justify-center">
                            <Icon size={15} />
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${rule.badge}`}
                          >
                            {rule.xp}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0B1F44] font-display">
                          {rule.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{rule.desc}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Portfolio Evidence Note */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                    <Briefcase size={15} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0B1F44]">
                      Portfolio &amp; Real Work Showcase
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      Add real deployed links and GitHub repositories in your <strong>Portfolio</strong> tab to demonstrate your skills to project owners.
                    </p>
                  </div>
                </div>

                {/* Anti-Cheat Fairness Note */}
                <div className="rounded-2xl bg-[#0B1F44] text-white p-4 flex items-start gap-3">
                  <ShieldCheck size={18} className="text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-100/90 leading-relaxed">
                    <strong className="!text-white">Fair Play Rule:</strong> Entry skill tests can only be taken once per skill so nobody can farm XP using external AI tools. Higher tiers (<strong className="text-amber-300">Novice 10 → Bronze 100 → Silver 300 → Gold 500 → Platinum 800</strong>) are earned through real team collaboration.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
