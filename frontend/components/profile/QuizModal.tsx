import React, { useState, useEffect } from 'react';
import { generateQuiz, evaluateQuiz } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import CoHubXpIcon from '@/components/ui/CoHubXpIcon';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  BrainCircuit,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

interface QuizModalProps {
  skillName: string;
  onClose: () => void;
  onSuccess: (skill: any, score: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizModal({ skillName, onClose, onSuccess }: QuizModalProps) {
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [quizResult, setQuizResult] = useState<{
    passed: boolean;
    score: number;
    total: number;
    xpEarned?: number;
  } | null>(null);

  useEffect(() => {
    loadQuiz();
  }, [skillName]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      setQuizResult(null);
      setCurrentQIndex(0);
      const data = await generateQuiz(skillName);
      if (data.questions && data.questions.length > 0) {
        setQuizId(data.quizId || null);
        setQuestions(data.questions);
        setAnswers(new Array(data.questions.length).fill(-1));
      } else {
        setToast({ message: 'No questions generated', type: 'error' });
      }
    } catch (err: any) {
      setToast({
        message: err?.response?.data?.error || 'Failed to generate assessment',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQIndex] = optIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex(currentQIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (answers.includes(-1)) {
      setToast({ message: 'Please answer all questions before submitting.', type: 'error' });
      return;
    }

    try {
      setEvaluating(true);
      const result = await evaluateQuiz(skillName, answers, quizId);
      setQuizResult(result);

      if (result.passed) {
        setTimeout(() => onSuccess(result.skill, result.xpEarned ?? 10), 2200);
      }
    } catch {
      setToast({ message: 'Failed to evaluate assessment', type: 'error' });
    } finally {
      setEvaluating(false);
    }
  };

  const answeredCount = answers.filter((a) => a !== -1).length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-[#081632]/70 backdrop-blur-sm"
          onClick={evaluating || quizResult?.passed ? undefined : onClose}
        />

        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}
          className="relative w-full max-w-2xl bg-white border border-slate-200/90 rounded-3xl shadow-2xl overflow-hidden"
        >
          {loading ? (
            <div className="p-14 text-center flex flex-col items-center justify-center min-h-[340px] bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] text-white">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }}
                className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-5"
              >
                <BrainCircuit className="w-8 h-8 text-blue-200" />
              </motion.div>
              <p className="text-lg font-extrabold !text-white font-display tracking-tight">
                Preparing Your {skillName} Assessment...
              </p>
              <p className="text-xs text-blue-200/80 mt-1.5">
                Selecting a randomized set of technical questions for this attempt
              </p>
            </div>
          ) : quizResult ? (
            <div className="p-10 text-center flex flex-col items-center justify-center min-h-[340px] space-y-5">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: quizResult.passed ? [0, 8, -8, 0] : 0 }}
                transition={{ type: 'spring', bounce: 0.45, duration: 0.7 }}
                className={`w-20 h-20 rounded-3xl flex items-center justify-center ${
                  quizResult.passed
                    ? 'bg-emerald-50 text-emerald-600 border-2 border-emerald-200'
                    : 'bg-rose-50 text-rose-600 border-2 border-rose-200'
                }`}
              >
                {quizResult.passed ? (
                  <CheckCircle2 className="w-10 h-10" />
                ) : (
                  <AlertCircle className="w-10 h-10" />
                )}
              </motion.div>

              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-[#0B1F44] font-display">
                  {quizResult.passed ? 'Skill Verified!' : 'Keep Practicing'}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  You scored{' '}
                  <span
                    className={`font-extrabold ${
                      quizResult.passed ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {quizResult.score}/{quizResult.total}
                  </span>
                  {quizResult.passed
                    ? ` in ${skillName}. Your verified skill and badge progress have been updated!`
                    : ' — you need at least 3 correct answers to verify this skill.'}
                </p>
              </div>

              {quizResult.passed ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.35, type: 'spring' }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1F44] text-amber-300 font-bold text-sm shadow-md"
                >
                  <CoHubXpIcon size={18} />
                  <span>+{quizResult.xpEarned ?? 10} XP Earned</span>
                </motion.div>
              ) : (
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary px-5 py-2.5 text-xs font-semibold"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={loadQuiz}
                    className="btn-primary px-5 py-2.5 text-xs font-semibold"
                  >
                    <RotateCcw size={14} />
                    <span>Try New Questions</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Dark-Navy Co Hub Header */}
              <div className="relative overflow-hidden px-6 py-5 bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] text-white flex justify-between items-center">
                <img
                  src="/lion-watermark.png"
                  alt=""
                  aria-hidden="true"
                  className="absolute right-10 -bottom-4 w-28 h-auto opacity-[0.12] pointer-events-none select-none"
                />
                <div className="relative z-10 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-blue-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold !text-white font-display leading-tight">
                        Skill Assessment
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                        {skillName}
                      </span>
                    </div>
                    <p className="text-xs text-blue-200/80 mt-0.5">
                      Question {currentQIndex + 1} of {questions.length} &bull; {answeredCount}/{questions.length} answered
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="relative z-10 text-blue-100 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/15 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Segmented Step Progress */}
              <div className="px-6 pt-4 flex items-center gap-2">
                {questions.map((_, idx) => {
                  const isCurrent = idx === currentQIndex;
                  const isAnswered = answers[idx] !== -1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentQIndex(idx)}
                      aria-label={`Go to question ${idx + 1}`}
                      className={`h-2 flex-1 rounded-full transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#2563EB] scale-y-125'
                          : isAnswered
                          ? 'bg-[#0B1F44]'
                          : 'bg-slate-200 hover:bg-slate-300'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Question Body */}
              <div className="p-6 relative min-h-[290px] overflow-hidden">
                <AnimatePresence mode="wait">
                  {questions[currentQIndex] && (
                    <motion.div
                      key={currentQIndex}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-5"
                    >
                      <h3 className="text-base sm:text-lg font-bold text-[#0B1F44] leading-relaxed font-display">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-lg bg-[#EFF6FF] text-[#2563EB] mr-2.5 text-xs font-extrabold">
                          Q{currentQIndex + 1}
                        </span>
                        {questions[currentQIndex].question}
                      </h3>

                      <div className="space-y-2.5">
                        {questions[currentQIndex].options.map((opt: string, idx: number) => {
                          const isSelected = answers[currentQIndex] === idx;
                          return (
                            <motion.button
                              key={idx}
                              type="button"
                              whileHover={{ x: 3 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => handleSelectOption(idx)}
                              className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 text-sm font-medium transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0B1F44] shadow-xs'
                                  : 'bg-white border-slate-200/80 text-slate-700 hover:border-[#2563EB]/40 hover:bg-[#F8FAFC]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'bg-[#2563EB] text-white'
                                      : 'bg-slate-100 text-[#0B1F44]'
                                  }`}
                                >
                                  {OPTION_LETTERS[idx] || idx + 1}
                                </span>
                                <span className="leading-snug">{opt}</span>
                              </div>
                              {isSelected && (
                                <CheckCircle2 size={18} className="text-[#2563EB] shrink-0" />
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-[#F8FAFC]">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentQIndex === 0 || evaluating}
                  className="btn-secondary px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                  <span>Previous</span>
                </button>

                {currentQIndex === questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={evaluating || answers.includes(-1)}
                    className="btn-primary px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
                  >
                    {evaluating ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    <span>{evaluating ? 'Evaluating...' : 'Submit Assessment'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-primary px-5 py-2.5 text-xs font-semibold"
                  >
                    <span>Next Question</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
