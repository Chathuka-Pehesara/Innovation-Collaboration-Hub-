'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { mentorChatApi, ChatMessage, MentorContext } from '@/lib/api/aiApi';
import { useAuthStore } from '@/lib/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  GraduationCap,
  Code2,
  Users,
  Lightbulb,
  ChevronDown,
} from 'lucide-react';

interface MentorChatProps {
  projectContext?: MentorContext;
}

type MentorTopic = 'general' | 'technical_planning' | 'team_building' | 'idea_refinement';

interface MentorOption {
  value: MentorTopic;
  label: string;
  role: string;
  Icon: typeof GraduationCap;
  description: string;
  initialGreeting: string;
}

const MENTORS: MentorOption[] = [
  {
    value: 'general',
    label: 'Dr. Evelyn',
    role: 'Success Mentor',
    Icon: GraduationCap,
    description: 'Specializes in project milestones, timelines, and academic requirements.',
    initialGreeting:
      'Hello! I am Dr. Evelyn. I am here to help you scope your project, manage your timeline, and reach your milestones. What are we building?',
  },
  {
    value: 'technical_planning',
    label: 'Devon',
    role: 'Tech Architect',
    Icon: Code2,
    description: 'Expert in system design, technology stacks, databases, and APIs.',
    initialGreeting:
      "Hey there! I'm Devon. Let's talk stacks. Tell me your project idea, and I can help map out your system architecture, choose databases, or design schemas.",
  },
  {
    value: 'team_building',
    label: 'Coach Marcus',
    role: 'Team Lead',
    Icon: Users,
    description: 'Expert in group synergy, roles distribution, and task assignment.',
    initialGreeting:
      "Hi! Coach Marcus here. A great project starts with a balanced team. Tell me what skills you need, and let's structure roles and plan your teamwork.",
  },
  {
    value: 'idea_refinement',
    label: 'Zara',
    role: 'Innovation Catalyst',
    Icon: Lightbulb,
    description: 'Focused on refinement, market need, pitches, and uniqueness.',
    initialGreeting:
      "Welcome! I'm Zara. Let's polish your concept. I can help refine your value proposition, find your target audience, and make your idea stand out.",
  },
];

export default function MentorChat({ projectContext }: MentorChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMentor, setActiveMentor] = useState<MentorOption>(MENTORS[0]);
  const [mentorMenuOpen, setMentorMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && pathname === '/messages') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('mentor') === 'true') {
        setIsOpen(true);
      }
    }
  }, [pathname]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{ role: 'assistant', content: activeMentor.initialGreeting }]);
    setSuggestions(['How do I start?', 'Suggest a stack', 'What roles do I need?']);
  }, [activeMentor]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setSuggestions([]);

    try {
      const history = messages.slice(1);
      const context: MentorContext = {
        project_title: projectContext?.project_title || '',
        project_description: projectContext?.project_description || '',
        user_skills: user?.specialization ? [user.specialization] : [],
        team_stage: projectContext?.team_stage || 'forming',
        project_type: activeMentor.value === 'technical_planning' ? 'web_app' : undefined,
        ...projectContext,
      };

      const response = await mentorChatApi(textToSend, history, context);
      setMessages((prev) => [...prev, { role: 'assistant', content: response.reply }]);

      if (response.suggestions && response.suggestions.length > 0) {
        setSuggestions(response.suggestions);
      } else if (response.follow_up_questions && response.follow_up_questions.length > 0) {
        setSuggestions(response.follow_up_questions);
      }
    } catch (err) {
      console.error('Mentor chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the mentor service right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const ActiveIcon = activeMentor.Icon;

  const isMessagesPage = pathname === '/messages';

  return (
    <div
      className={`fixed right-6 z-50 flex flex-col items-end transition-all ${
        isMessagesPage && !isOpen ? 'bottom-24' : 'bottom-6'
      }`}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.2 }}
            className="w-80 sm:w-96 h-[520px] bg-white border border-slate-200/90 rounded-3xl shadow-[0_24px_60px_-15px_rgba(8,22,50,0.3)] flex flex-col mb-4 overflow-hidden"
          >
            {/* Dark-Navy Co Hub Header */}
            <div className="relative bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-4 text-white shrink-0">
              <div className="flex justify-between items-center gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center p-1.5 shrink-0">
                    <img
                      src="/lion-watermark.png"
                      alt="Co Hub"
                      className="w-full h-full object-contain brightness-0 invert"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="!text-white font-bold text-sm tracking-tight truncate">
                      {activeMentor.label}
                    </h4>
                    <span className="text-[11px] text-blue-200 font-medium">
                      {activeMentor.role}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close mentor chat"
                  className="text-blue-200 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mentor Switcher */}
              <div className="relative mt-3 pt-2.5 border-t border-white/15">
                <button
                  type="button"
                  onClick={() => setMentorMenuOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white font-medium transition-colors cursor-pointer"
                >
                  <span className="truncate">
                    Switch Mentor: <strong className="font-semibold">{activeMentor.label}</strong>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 transition-transform ${mentorMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {mentorMenuOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-xl p-1.5 z-30">
                    {MENTORS.map((m) => {
                      const MIcon = m.Icon;
                      const isSelected = m.value === activeMentor.value;
                      return (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => {
                            setActiveMentor(m);
                            setMentorMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-left ${
                            isSelected
                              ? 'bg-[#0B1F44] text-white'
                              : 'text-[#0B1F44] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                          }`}
                        >
                          <MIcon size={14} className="shrink-0" />
                          <span className="truncate font-semibold">{m.label}</span>
                          <span
                            className={`ml-auto text-[10px] ${
                              isSelected ? 'text-blue-200' : 'text-slate-400'
                            }`}
                          >
                            {m.role}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Messages area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#F8FAFC]">
              {messages.map((msg, i) => {
                const isUser = msg.role === 'user';
                return (
                  <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        isUser
                          ? 'bg-[#0B1F44] text-white rounded-br-xs shadow-sm'
                          : 'bg-white border border-slate-200/80 text-[#0B1F44] rounded-bl-xs shadow-2xs'
                      }`}
                    >
                      {!isUser && i === 0 && (
                        <p className="text-[10px] text-[#2563EB] font-bold uppercase mb-1.5 tracking-wider border-b border-slate-100 pb-1">
                          {activeMentor.description}
                        </p>
                      )}
                      <span className="whitespace-pre-line">{msg.content}</span>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-xs px-4 py-3 flex gap-1.5 items-center shadow-2xs">
                    <span
                      className="w-1.5 h-1.5 bg-[#2563EB] rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-[#2563EB] rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-[#2563EB] rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick suggestions */}
            {suggestions.length > 0 && (
              <div className="px-4 py-2.5 bg-white flex flex-wrap gap-1.5 shrink-0 border-t border-slate-100 max-h-[80px] overflow-y-auto">
                {suggestions.map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSend(sug)}
                    className="px-2.5 py-1 rounded-full border border-blue-200/80 hover:border-[#2563EB] bg-[#EFF6FF] hover:bg-[#2563EB] text-[11px] text-[#2563EB] hover:text-white font-semibold transition-all text-left truncate max-w-[210px] cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-3 border-t border-slate-200/80 bg-white flex gap-2 items-center"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask ${activeMentor.label}...`}
                className="flex-1 px-3.5 py-2.5 text-xs rounded-full focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 focus:border-[#2563EB] bg-[#F8FAFC] border border-slate-200 text-[#0B1F44] font-medium placeholder-slate-400"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-[#0B1F44] hover:bg-[#16336B] text-white rounded-full p-2.5 shadow-sm transition-all hover:-translate-y-0.5 shrink-0 disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Co Hub Floating Action Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#081632] via-[#0B1F44] to-[#2563EB] hover:shadow-[0_12px_28px_-4px_rgba(37,99,235,0.45)] flex items-center justify-center text-white shadow-xl shadow-[#081632]/30 relative border-2 border-white/25 group cursor-pointer"
        title="Consult Co Hub Mentor"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-5 h-5" />
            </motion.div>
          ) : (
            <motion.div
              key="lion"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center w-8 h-8"
            >
              <img
                src="/lion-watermark.png"
                alt="Co Hub Mentor"
                className="w-full h-full object-contain brightness-0 invert group-hover:hidden"
              />
              <MessageSquare className="w-5 h-5 hidden group-hover:block" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
