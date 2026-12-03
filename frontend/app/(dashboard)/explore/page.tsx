'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { evaluateIdeaApi, IdeaEvaluationResponse } from '@/lib/api/aiApi';
import IdeaEvaluator from '@/components/ai/IdeaEvaluator';
import StatusBadge from '@/components/StatusBadge';
import Toast from '@/components/Toast';
import CustomSelect from '@/components/ui/CustomSelect';
import Link from 'next/link';
import { ArrowRight, Sparkles, Plus } from 'lucide-react';

const PROJECT_COVERS = [
  '/project-cover-1.jpg',
  '/project-cover-2.jpg',
  '/project-cover-3.jpg',
];

function formatProjectStatus(status: string): { label: string; isOpen: boolean } {
  const normalized = (status || 'open').toLowerCase();
  const isOpen = normalized === 'open' || normalized === 'active' || normalized === 'recruiting';
  const label = normalized
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { label, isOpen };
}

interface ProjectMemberUser {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  status: string;
  teamSize: number;
  createdAt: string;
  category?: { name: string } | null;
  owner?: ProjectMemberUser | null;
  team?: {
    members?: Array<{ user: ProjectMemberUser }>;
  } | null;
  tags?: Array<{ tag: { name: string } }>;
  skills?: Array<{ skill: { name: string } }>;
  aiResult?: { score: number; suggestions: string } | null;
}

function getJoinedMembers(project: Project): ProjectMemberUser[] {
  const teamMembers = project.team?.members?.map((m) => m.user).filter(Boolean) || [];
  if (project.owner) {
    return [project.owner, ...teamMembers.filter((m) => m.id !== project.owner!.id)];
  }
  return teamMembers;
}

interface Category {
  id: string;
  name: string;
}

export default function ExplorePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // AI evaluation states
  const [evaluating, setEvaluating] = useState(false);
  const [activeEvaluation, setActiveEvaluation] = useState<IdeaEvaluationResponse | null>(null);
  
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/projects/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/projects', {
        params: { 
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
          status: selectedStatus || undefined,
          page,
          limit: 9
        }
      });
      setProjects(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [searchQuery, selectedCategory, selectedStatus, page]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(e.target.value);
    setPage(1);
  };

  const handleOpenEvaluation = async (project: Project) => {
    setSelectedProject(project);
    setActiveEvaluation(null);
    
    // Check if project already has a stored AI result
    if (project.aiResult) {
      try {
        const parsedSuggestions = JSON.parse(project.aiResult.suggestions);
        setActiveEvaluation({
          overall_score: project.aiResult.score,
          feasibility_score: Math.round(project.aiResult.score * 0.95), // derived for mock display
          feasibility_rationale: 'Feasibility checked against normal student workload constraints.',
          innovation_score: Math.round(project.aiResult.score * 0.98),
          innovation_rationale: 'Innovation rating calculated based on uniqueness and campus utility.',
          impact_score: Math.round(project.aiResult.score * 1.02),
          impact_rationale: 'Impact measured on potential value of student life optimization.',
          strengths: parsedSuggestions.filter((_: any, i: number) => i % 2 === 0).slice(0, 4),
          weaknesses: ['Requires initial student buy-in.', 'Requires database query caching mechanisms.'],
          recommendations: parsedSuggestions.filter((_: any, i: number) => i % 2 !== 0).slice(0, 4),
          suggested_tech_stack: project.skills?.map(s => s.skill.name) || ['React', 'Node.js']
        });
      } catch (e) {
        console.error('Failed to parse existing AI suggestions:', e);
      }
    }
  };

  const handleRunAIEvaluation = async () => {
    if (!selectedProject) return;
    try {
      setEvaluating(true);
      const res = await evaluateIdeaApi(selectedProject.title, selectedProject.description);
      setActiveEvaluation(res);
      
      // Update local projects list state if needed
      setProjects(prev => prev.map(p => {
        if (p.id === selectedProject.id) {
          return {
            ...p,
            aiResult: { score: res.overall_score, suggestions: JSON.stringify(res.recommendations) }
          };
        }
        return p;
      }));

      // Optionally save to backend
      await api.post(`/projects/${selectedProject.id}/ai-result`, {
        score: res.overall_score,
        suggestions: res.recommendations
      });
      
      setToastType('success');
      setToastMsg('AI analysis complete! Scorecard updated.');
    } catch (err) {
      console.error(err);
      setToastType('error');
      setToastMsg('AI service evaluation request failed.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <Toast
          message={toastMsg}
          type={toastType}
          onClose={() => setToastMsg(null)}
        />
      )}

      {/* Header and Search/Filters */}
      <div className="flex flex-col gap-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-extrabold text-[#0B1F44] tracking-tight font-display">
              Explore Campus Projects
            </h1>
            <p className="text-slate-500 text-sm">
              Discover innovative student-led projects and review their AI compatibility metrics.
            </p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1F44] hover:bg-[#16336B] !text-white text-sm font-semibold shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>New Project</span>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-96 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search projects..."
              className="w-full rounded-xl bg-white border border-slate-200/90 text-sm text-[#0B1F44] placeholder:text-slate-400 px-4 py-2.5 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 shadow-2xs"
            />
          </div>
          <CustomSelect
            value={selectedCategory}
            onChange={(val) => {
              setSelectedCategory(val);
              setPage(1);
            }}
            placeholder="All Categories"
            className="w-full md:w-52"
            options={[
              { value: '', label: 'All Categories' },
              ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
            ]}
          />
          <CustomSelect
            value={selectedStatus}
            onChange={(val) => {
              setSelectedStatus(val);
              setPage(1);
            }}
            placeholder="All Statuses"
            className="w-full md:w-48"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'DRAFT', label: 'Draft' },
              { value: 'OPEN', label: 'Open' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'COMPLETED', label: 'Completed' },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl bg-white border border-slate-200/70 animate-pulse"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white border border-slate-200/80 p-16 rounded-2xl text-center text-slate-500 text-sm shadow-2xs">
          No projects found matching your criteria.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((proj, idx) => {
              const { label: statusLabel, isOpen } = formatProjectStatus(proj.status);
              const joinedMembers = getJoinedMembers(proj);
              const visibleMembers = joinedMembers.slice(0, 4);
              const coverSrc = proj.imageUrl || PROJECT_COVERS[idx % PROJECT_COVERS.length];
              return (
                <div
                  key={proj.id}
                  className="group rounded-2xl bg-white border border-slate-200/80 hover:border-[#2563EB]/40 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image + Floating Status Pill */}
                    <Link
                      href={`/projects/${proj.id}`}
                      className="block relative h-36 w-full overflow-hidden bg-[#081632]"
                    >
                      <img
                        src={coverSrc}
                        alt={proj.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-xs backdrop-blur-xs ${
                          isOpen
                            ? 'bg-emerald-50/95 text-emerald-700'
                            : 'bg-amber-50/95 text-amber-800'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOpen ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {statusLabel}
                      </span>
                    </Link>

                    {/* Title, Description & Tags */}
                    <div className="p-5 space-y-2.5">
                      <Link href={`/projects/${proj.id}`} className="block">
                        <h3 className="text-[16px] font-bold text-[#0B1F44] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-1">
                          {proj.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {proj.description}
                      </p>

                      {(proj.category || (proj.tags && proj.tags.length > 0)) && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.category && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-semibold">
                              {proj.category.name}
                            </span>
                          )}
                          {proj.tags?.slice(0, 2).map((t) => (
                            <span
                              key={t.tag.name}
                              className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              #{t.tag.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Only Real Joined Members */}
                  <div className="px-5 pb-4 pt-3 flex items-center justify-between gap-2 border-t border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex -space-x-1.5 shrink-0">
                        {visibleMembers.map((member, aIdx) => {
                          const bgColors = [
                            'bg-[#0B1F44]',
                            'bg-[#1D4ED8]',
                            'bg-[#0F295C]',
                            'bg-[#2563EB]',
                          ];
                          return member.avatarUrl ? (
                            <img
                              key={member.id}
                              src={member.avatarUrl}
                              alt={member.name}
                              title={member.name}
                              className="w-6 h-6 rounded-full object-cover border-2 border-white shrink-0"
                            />
                          ) : (
                            <span
                              key={member.id}
                              title={member.name}
                              className={`w-6 h-6 rounded-full ${
                                bgColors[aIdx % bgColors.length]
                              } text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shrink-0`}
                            >
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          );
                        })}
                      </div>
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                        {joinedMembers.length}/{proj.teamSize} joined
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEvaluation(proj)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1F44] hover:text-[#2563EB] bg-slate-100 hover:bg-[#EFF6FF] px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                      >
                        <Sparkles size={12} className="text-[#2563EB]" />
                        <span>Analyze</span>
                      </button>
                      <Link
                        href={`/projects/${proj.id}`}
                        title="View Details"
                        className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#2563EB] hover:bg-[#0B1F44] hover:text-white flex items-center justify-center transition-colors"
                      >
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0B1F44] hover:border-[#0B1F44] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Previous
              </button>
              <span className="text-slate-500 text-xs font-medium">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0B1F44] hover:border-[#0B1F44] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Idea Evaluation Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-4xl max-h-[85vh] bg-[#161822] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-up">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/5 bg-[#1C1F2E]/40 flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-bold text-white truncate max-w-lg">{selectedProject.title}</h2>
                <p className="text-xs text-gray-400 mt-1">Idea refinement and capability gap analytics</p>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6">
              {/* Concept description */}
              <div className="space-y-2">
                <h4 className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Concept Brief</h4>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line bg-white/[0.01] border border-white/5 p-4 rounded-xl">
                  {selectedProject.description}
                </p>
              </div>

              {/* Required Skills */}
              {selectedProject.skills && selectedProject.skills.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Desired Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.skills.map((s) => (
                      <span key={s.skill.name} className="px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/10 text-xs font-medium">
                        {s.skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Evaluation scorecards */}
              {activeEvaluation ? (
                <div className="border-t border-white/5 pt-6">
                  <IdeaEvaluator evaluation={activeEvaluation} />
                </div>
              ) : (
                <div className="border-t border-white/5 pt-12 pb-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto text-2xl animate-pulse">
                    💡
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h4 className="text-white font-bold text-base">Unanalyzed Concept</h4>
                    <p className="text-gray-400 text-xs leading-relaxed">
                      This project has not been run through the AI evaluator yet. Analyze the concept now to generate scorecards, feasibility assessments, weaknesses, and a recommended tech stack.
                    </p>
                  </div>
                  <button
                    onClick={handleRunAIEvaluation}
                    disabled={evaluating}
                    className="btn-primary px-8 py-3 text-sm mx-auto"
                  >
                    {evaluating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Analyzing Pitch...
                      </>
                    ) : (
                      <>🪄 Evaluate with AI</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
