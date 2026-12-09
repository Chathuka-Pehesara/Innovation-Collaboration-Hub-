import { useState, useEffect } from 'react';
import { getCategories } from '@/lib/api';
import { generateDescriptionApi, refineDescriptionApi } from '@/lib/api/aiApi';
import TagInput from './TagInput';
import CustomSelect from './ui/CustomSelect';
import { PenLine, SlidersHorizontal, Loader2, CheckCircle2, AlertCircle, Image as ImageIcon, Github } from 'lucide-react';

const COVER_PRESETS = [
  { label: 'AI & Tech', url: '/project-cover-1.jpg' },
  { label: 'Sustainability', url: '/project-cover-2.jpg' },
  { label: 'Smart Campus', url: '/project-cover-3.jpg' },
];

export interface ProjectInitialData {
  title?: string;
  description?: string;
  imageUrl?: string;
  githubUrl?: string;
  categoryId?: string;
  status?: string;
  teamSize?: number;
  tags?: Array<{ tag: { name: string } }>;
  skills?: Array<{ skill: { name: string } }>;
}

export interface ProjectFormData {
  title: string;
  description: string;
  imageUrl: string;
  githubUrl: string;
  categoryId: string | null;
  status: string;
  teamSize: number;
  tags: string[];
  skills: string[];
}

interface FormErrors {
  title?: string;
  description?: string;
  categoryId?: string;
  githubUrl?: string;
}

interface Category {
  id: string;
  name: string;
}

interface ProjectFormProps {
  initialData?: ProjectInitialData;
  onSubmit: (data: ProjectFormData) => void;
  isSubmitting: boolean;
}

export default function ProjectForm({ initialData = {}, onSubmit, isSubmitting }: ProjectFormProps) {
  const [title, setTitle] = useState(initialData.title || '');
  const [description, setDescription] = useState(initialData.description || '');
  const [imageUrl, setImageUrl] = useState(initialData.imageUrl || '/project-cover-1.jpg');
  const [githubUrl, setGithubUrl] = useState(initialData.githubUrl || '');
  const [categoryId, setCategoryId] = useState(initialData.categoryId || '');
  const [status, setStatus] = useState(initialData.status || 'Draft');
  const [teamSize, setTeamSize] = useState<number | string>(initialData.teamSize || 1);
  const [tagsInput, setTagsInput] = useState<string[]>(
    initialData.tags ? initialData.tags.map((t) => t.tag.name) : []
  );
  const [skillsInput, setSkillsInput] = useState<string[]>(
    initialData.skills ? initialData.skills.map((s) => s.skill.name) : []
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [categories, setCategories] = useState<Category[]>([]);
  
  // AI assistant loading states
  const [aiDrafting, setAiDrafting] = useState(false);
  const [aiRefining, setAiRefining] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    if (initialData.title !== undefined) setTitle(initialData.title);
    if (initialData.description !== undefined) setDescription(initialData.description);
    if (initialData.imageUrl !== undefined) setImageUrl(initialData.imageUrl || '/project-cover-1.jpg');
    if (initialData.githubUrl !== undefined) setGithubUrl(initialData.githubUrl || '');
    if (initialData.categoryId !== undefined) setCategoryId(initialData.categoryId || '');
    if (initialData.status !== undefined) setStatus(initialData.status || 'Draft');
    if (initialData.teamSize !== undefined) setTeamSize(initialData.teamSize || 1);
  }, [
    initialData.title,
    initialData.description,
    initialData.imageUrl,
    initialData.githubUrl,
    initialData.categoryId,
    initialData.status,
    initialData.teamSize,
  ]);

  // AI Assistant: Generate Description
  const handleAIDraft = async () => {
    if (!title.trim()) {
      setErrors(prev => ({ ...prev, title: 'Title is required to draft with AI.' }));
      return;
    }
    try {
      setAiDrafting(true);
      setAiMessage(null);
      const res = await generateDescriptionApi({
        title,
        keywords: tagsInput.length > 0 ? tagsInput : ['development', 'innovation'],
        template: 'standard'
      });
      setDescription(res.description);
      // Auto-populate suggested skills if any
      if (res.suggested_skills && res.suggested_skills.length > 0) {
        setSkillsInput(prev => Array.from(new Set([...prev, ...res.suggested_skills])));
      }
      setAiMessage('AI description drafted successfully.');
    } catch (err) {
      console.error(err);
      setAiMessage('Failed to generate AI draft.');
    } finally {
      setAiDrafting(false);
    }
  };

  // AI Assistant: Refine Description
  const handleAIRefine = async () => {
    if (description.trim().length < 10) {
      setErrors(prev => ({ ...prev, description: 'Write a basic concept first (min 10 chars).' }));
      return;
    }
    try {
      setAiRefining(true);
      setAiMessage(null);
      const res = await refineDescriptionApi(title || 'Project Idea', description, 'clarity');
      setDescription(res.refined_description);
      setAiMessage('AI description refined successfully.');
    } catch (err) {
      console.error(err);
      setAiMessage('Failed to refine description.');
    } finally {
      setAiRefining(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation
    const newErrors: FormErrors = {};
    if (title.trim().length < 5) newErrors.title = 'Title must be at least 5 characters long.';
    if (description.trim().length < 20) newErrors.description = 'Description must be at least 20 characters long.';
    if (!categoryId) newErrors.categoryId = 'Please select a category.';
    if (!githubUrl.trim()) {
      newErrors.githubUrl = 'GitHub repository URL is required.';
    } else if (!/^https?:\/\/(www\.)?github\.com\/[^/\s]+\/[^/\s]+/i.test(githubUrl.trim())) {
      newErrors.githubUrl = 'Enter a valid GitHub repository URL (e.g., https://github.com/owner/repo).';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    
    onSubmit({
      title,
      description,
      imageUrl: imageUrl.trim(),
      githubUrl: githubUrl.trim(),
      categoryId: categoryId || null,
      status,
      teamSize: typeof teamSize === 'string' ? parseInt(teamSize) || 1 : teamSize,
      tags: tagsInput,
      skills: skillsInput
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      <div>
        <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
          Project Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setErrors(prev => ({...prev, title: ''})); }}
          className={`w-full glass-input px-4 py-3 text-sm ${errors.title ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
          placeholder="E.g., AI-Powered Campus Map"
        />
        {errors.title && <p className="text-red-500 text-xs font-medium mt-1.5">{errors.title}</p>}
      </div>

      <div>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
          <label className="block text-sm font-semibold text-[#0B1F44]">Description</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAIDraft}
              disabled={aiDrafting || aiRefining}
              className="inline-flex items-center gap-1.5 text-xs bg-[#EFF6FF] hover:bg-[#2563EB] border border-blue-200 hover:border-[#2563EB] text-[#2563EB] hover:text-white font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-40 disabled:hover:translate-y-0"
            >
              {aiDrafting ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Drafting...</span>
                </>
              ) : (
                <>
                  <PenLine size={13} />
                  <span>AI Draft</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleAIRefine}
              disabled={aiDrafting || aiRefining}
              className="inline-flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-[#0B1F44] border border-slate-200 hover:border-[#0B1F44] text-[#0B1F44] hover:text-white font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-40 disabled:hover:translate-y-0"
            >
              {aiRefining ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Refining...</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal size={13} />
                  <span>AI Refine</span>
                </>
              )}
            </button>
          </div>
        </div>
        <textarea
          rows={5}
          value={description}
          onChange={(e) => { setDescription(e.target.value); setErrors(prev => ({...prev, description: ''})); }}
          className={`w-full glass-input px-4 py-3 text-sm resize-none ${errors.description ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
          placeholder="Describe your project idea in detail..."
        />
        {aiMessage && (
          <p className={`inline-flex items-center gap-1.5 text-xs mt-1.5 font-medium ${aiMessage.includes('Failed') ? 'text-rose-600' : 'text-emerald-600'}`}>
            {aiMessage.includes('Failed') ? <AlertCircle size={13} /> : <CheckCircle2 size={13} />}
            <span>{aiMessage}</span>
          </p>
        )}
        <div className="flex justify-between items-center mt-1.5">
          {errors.description ? (
            <p className="text-red-500 text-xs font-medium">{errors.description}</p>
          ) : (
            <p className="text-slate-500 text-xs">Minimum 20 characters.</p>
          )}
          <p className={`text-xs font-medium ${description.length < 20 ? 'text-amber-600' : 'text-emerald-600'}`}>
            {description.length} chars
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Category</label>
          <CustomSelect
            value={categoryId}
            onChange={(val) => {
              setCategoryId(val);
              setErrors((prev) => ({ ...prev, categoryId: '' }));
            }}
            placeholder="Select Category"
            hasError={Boolean(errors.categoryId)}
            options={[
              { value: '', label: 'Select Category' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
          {errors.categoryId && <p className="text-red-500 text-xs font-medium mt-1.5">{errors.categoryId}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Status</label>
          <CustomSelect
            value={status}
            onChange={setStatus}
            placeholder="Select Status"
            options={[
              { value: 'Draft', label: 'Draft (Private)' },
              { value: 'In Progress', label: 'Open / In Progress (Public)' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Archived', label: 'Archived' },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">Team Size</label>
          <input
            required
            type="number"
            min="1"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value === '' ? '' : parseInt(e.target.value))}
            className="w-full glass-input px-4 py-3 text-sm"
            placeholder="e.g., 4"
          />
        </div>

        <div>
          <TagInput 
            label="Tags"
            tags={tagsInput} 
            onChange={setTagsInput} 
            placeholder="React, AI, Sustainability..." 
          />
        </div>
      </div>

      <div>
        <TagInput 
          label="Required Skills"
          tags={skillsInput} 
          onChange={setSkillsInput} 
          placeholder="Frontend, Python, UI Design..." 
        />
      </div>

      {/* Required GitHub Repository Link */}
      <div>
        <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5 flex items-center gap-2">
          <Github size={15} className="text-[#2563EB]" />
          <span>GitHub Repository URL <span className="text-rose-500">*</span></span>
        </label>
        <input
          type="url"
          value={githubUrl}
          onChange={(e) => {
            setGithubUrl(e.target.value);
            setErrors((prev) => ({ ...prev, githubUrl: '' }));
          }}
          placeholder="https://github.com/username/repository"
          className={`w-full glass-input px-4 py-3 text-sm ${
            errors.githubUrl ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''
          }`}
        />
        {errors.githubUrl ? (
          <p className="text-red-500 text-xs font-medium mt-1.5">{errors.githubUrl}</p>
        ) : (
          <p className="text-slate-500 text-xs mt-1.5">
            Required for Contributor Commit Rankings and team repository access.
          </p>
        )}
      </div>

      {/* Project Cover Image */}
      <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <label className="text-sm font-semibold text-[#0B1F44] flex items-center gap-2">
            <ImageIcon size={16} className="text-[#2563EB]" />
            <span>Project Cover Image</span>
          </label>
          <span className="text-xs text-slate-500">Pick a preset or paste an image URL</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {COVER_PRESETS.map((preset) => {
            const isSelected = imageUrl === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                onClick={() => setImageUrl(preset.url)}
                className={`group relative h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-sm'
                    : 'border-slate-200 hover:border-[#0B1F44]/50'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081632]/85 to-transparent px-2 py-1 text-[10px] font-semibold text-white text-left">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://... or /project-cover-1.jpg"
          className="w-full glass-input px-4 py-2.5 text-sm"
        />
      </div>

      <div className="pt-5 border-t border-slate-200/80 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full md:w-auto px-8 py-3 btn-primary text-sm disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {isSubmitting ? 'Saving...' : 'Save Project'}
        </button>
      </div>
    </form>
  );
}
