'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

interface PortfolioItemProps {
  item: {
    id: string | number;
    title: string;
    description?: string | null;
    imageUrl?: string | null;
    tags?: string[] | null;
    url?: string | null;
  };
}

export function PortfolioCard({ item }: PortfolioItemProps) {
  return (
    <div className="bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:border-[#2563EB]/40 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 shadow-2xs hover:shadow-md transition-all duration-200">
      {item.imageUrl && (
        <div className="relative w-full sm:w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-slate-200/70">
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <h4 className="text-sm font-bold text-[#0B1F44] truncate">{item.title}</h4>
          {item.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {item.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-semibold bg-[#EFF6FF] text-[#2563EB] px-2 py-0.5 rounded-full border border-blue-200/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-3 text-xs text-[#2563EB] hover:text-[#0B1F44] font-semibold transition-colors w-fit"
          >
            <span>View Project</span>
            <ArrowRight size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
