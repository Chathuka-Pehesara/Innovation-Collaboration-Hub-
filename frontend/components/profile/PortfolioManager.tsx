/**
 * @file        PortfolioManager.tsx
 * @owner       IT Team
 * @description Portfolio manager - add, edit, and remove portfolio items
 * @depends     React, profileApi, Image
 */

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  PortfolioItem,
  getPortfolio,
  addPortfolioItem,
  removePortfolioItem,
  analyzePortfolioProject,
  submitPortfolioProject,
} from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import ProjectQuizModal from './ProjectQuizModal';
import { Briefcase, Plus, X, Github, Trash2, Loader2, FolderGit2 } from 'lucide-react';

interface PortfolioManagerProps {
  userId: string;
  onItemsUpdate?: (items: PortfolioItem[]) => void;
}

export default function PortfolioManager({ userId, onItemsUpdate }: PortfolioManagerProps) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    url: '',
    imageUrl: '',
    tags: [] as string[],
    tagInput: '',
  });

  useEffect(() => {
    fetchPortfolio();
  }, [userId]);

  const fetchPortfolio = async () => {
    setIsLoading(true);
    try {
      const data = await getPortfolio(userId);
      setItems(data);
    } catch (error) {
      setToast({ message: 'Failed to fetch portfolio', type: 'error' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTag = () => {
    if (formData.tagInput.trim() && formData.tags.length < 10) {
      setFormData({
        ...formData,
        tags: [...formData.tags, formData.tagInput.trim()],
        tagInput: '',
      });
    }
  };

  const handleRemoveTag = (index: number) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((_, i) => i !== index),
    });
  };

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setToast({ message: 'Please enter a project title', type: 'error' });
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzePortfolioProject(userId, {
        title: formData.title.trim(),
        description: formData.description.trim(),
      });
      
      if (analysis.validationQuiz && analysis.validationQuiz.length > 0) {
        setExtractedSkills(analysis.extractedSkills);
        setQuizQuestions(analysis.validationQuiz);
      } else {
        // No skills detected, just submit immediately
        await submitProject([]);
      }
    } catch (error) {
      setToast({ message: 'Failed to analyze project', type: 'error' });
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const submitProject = async (answers: number[]) => {
    setIsAdding(true);
    try {
      const result = await submitPortfolioProject(userId, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        url: formData.url.trim(),
        imageUrl: formData.imageUrl.trim(),
        tags: formData.tags,
        answers,
        extractedSkills
      });

      setItems([result.item, ...items]);
      onItemsUpdate?.([result.item, ...items]);
      setToast({ message: 'Portfolio item added! ' + (result.badgesEarned?.length > 0 ? 'You earned new badges!' : ''), type: 'success' });
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        url: '',
        imageUrl: '',
        tags: [],
        tagInput: '',
      });
      setQuizQuestions([]);
      setExtractedSkills([]);
      return { passed: true, badgesEarned: result.badgesEarned || [] };
    } catch (error) {
      setToast({ message: 'Failed to submit portfolio item', type: 'error' });
      console.error(error);
      return { passed: false, badgesEarned: [] };
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to remove this portfolio item?')) return;

    try {
      await removePortfolioItem(userId, itemId);
      const updated = items.filter((item) => item.id !== itemId);
      setItems(updated);
      onItemsUpdate?.(updated);
      setToast({ message: 'Portfolio item removed', type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to remove item', type: 'error' });
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
        <div className="animate-pulse space-y-4">
          <div className="h-5 bg-slate-200 rounded w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="h-56 bg-slate-100 rounded-2xl" />
            <div className="h-56 bg-slate-100 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Briefcase size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0B1F44] font-display">Portfolio</h2>
            <p className="text-xs text-slate-500">
              Showcase your completed builds, repositories, and side projects.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className={showForm ? 'btn-secondary px-5 py-2.5 text-xs' : 'btn-primary px-5 py-2.5 text-xs'}
        >
          {showForm ? (
            <>
              <X size={14} />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <Plus size={14} />
              <span>Add Project</span>
            </>
          )}
        </button>
      </div>

      {/* Add Project Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-6 bg-[#F8FAFC] rounded-2xl border border-slate-200/80 space-y-5"
        >
          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
              Project Title*
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter project title"
              className="w-full glass-input px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your project..."
              rows={3}
              className="w-full glass-input px-4 py-3 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
                Project URL
              </label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full glass-input px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
                Image URL
              </label>
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full glass-input px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Tags</label>
            <div className="flex gap-2.5 mb-3">
              <input
                type="text"
                value={formData.tagInput}
                onChange={(e) => setFormData({ ...formData, tagInput: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type and press Enter to add a tag"
                className="flex-1 glass-input px-4 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="btn-secondary px-5 py-2.5 text-xs"
              >
                Add
              </button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80 font-semibold px-3 py-1 rounded-full text-xs"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(idx)}
                      className="text-[#2563EB] hover:text-[#0B1F44] cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isAdding || isAnalyzing || !formData.title.trim()}
              className="w-full sm:w-auto px-8 py-3 btn-primary text-sm disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isAnalyzing ? 'Analyzing Skills...' : isAdding ? 'Adding...' : 'Add Project'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Portfolio Items List */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/90 hover:border-[#2563EB]/40 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Image or Co Hub Fallback Banner */}
                {item.imageUrl ? (
                  <div className="relative w-full h-44 bg-slate-100 overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-28 bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#1D4ED8] flex items-center justify-center text-white/80">
                    <FolderGit2 size={28} />
                  </div>
                )}

                {/* Content */}
                <div className="p-5 space-y-2">
                  <h3 className="text-base font-bold text-[#0B1F44] group-hover:text-[#2563EB] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-[#EFF6FF] text-[#2563EB] border border-blue-200/70 font-semibold px-2.5 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="px-5 pb-4 pt-3 flex items-center justify-between gap-2 border-t border-slate-200/70">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0B1F44] hover:bg-[#16336B] !text-white text-xs font-semibold rounded-full shadow-2xs transition-all hover:-translate-y-0.5"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>Repository</span>
                  </a>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-700 font-semibold text-xs transition-colors px-2.5 py-1.5 rounded-full hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-slate-500 text-sm bg-[#F8FAFC] rounded-2xl border border-dashed border-slate-300">
          No portfolio items yet. Start by adding your first project.
        </div>
      )}

      {quizQuestions.length > 0 && (
        <ProjectQuizModal 
          questions={quizQuestions} 
          onClose={() => {
            setQuizQuestions([]);
            setIsAdding(false);
          }}
          onSubmit={submitProject}
        />
      )}
    </div>
  );
}
