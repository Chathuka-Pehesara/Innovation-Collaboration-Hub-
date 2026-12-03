import { useState } from 'react';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  label?: string;
}

export default function TagInput({ tags, onChange, placeholder, label }: TagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (newTag && !tags.includes(newTag)) {
        onChange([...tags, newTag]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((t: string) => t !== tagToRemove));
  };

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">{label}</label>}
      <div className="glass-input p-2.5 min-h-[46px] flex flex-wrap gap-2 items-center">
        {tags.map((tag, index) => (
          <span 
            key={index} 
            className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#2563EB] border border-blue-200/80"
          >
            {tag}
            <button 
              type="button" 
              onClick={() => removeTag(tag)}
              className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors cursor-pointer focus:outline-none"
            >
              &times;
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-[#0B1F44] placeholder-slate-400"
        />
      </div>
      <p className="text-xs text-slate-500 mt-1.5">Press Enter or comma to add a tag</p>
    </div>
  );
}
