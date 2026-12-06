'use client';

import React from 'react';

interface AchievementEmblemProps {
  emblem: string;
  size?: number;
  locked?: boolean;
}

/**
 * Unique custom-crafted SVG emblem for each Co Hub achievement.
 */
export default function AchievementEmblem({
  emblem,
  size = 48,
  locked = false,
}: AchievementEmblemProps) {
  const filterClass = locked ? 'grayscale opacity-55' : '';

  const renderSvg = () => {
    switch (emblem) {
      case 'compass-spark':
        // Circular Starburst Compass (First Spark)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-compass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="28" fill="url(#emb-compass)" stroke="#BAE6FD" strokeWidth="2.5" />
            <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeDasharray="3 3" />
            <path d="M32 13L36.5 27.5L51 32L36.5 36.5L32 51L27.5 36.5L13 32L27.5 27.5Z" fill="#FEF08A" />
            <circle cx="32" cy="32" r="4" fill="#0B1F44" />
          </svg>
        );

      case 'triple-prism':
        // Tri-Gem Prism Crest (Polyglot Innovator)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-prism" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#A855F7" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
            </defs>
            <polygon points="32,4 58,20 50,54 14,54 6,20" fill="url(#emb-prism)" stroke="#E9D5FF" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="32,14 44,32 32,48 20,32" fill="#FFFFFF" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="32" cy="24" r="3.5" fill="#FDE047" />
            <circle cx="24" cy="38" r="3.5" fill="#93C5FD" />
            <circle cx="40" cy="38" r="3.5" fill="#F9A8D4" />
          </svg>
        );

      case 'squad-shield':
        // Emerald Twin-Shield Crest (Squad Member)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-squad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>
            <path d="M32 6L54 14V32C54 45 43 54 32 58C21 54 10 45 10 32V14L32 6Z" fill="url(#emb-squad)" stroke="#A7F3D0" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="25" cy="27" r="5" fill="#ECFDF5" />
            <circle cx="39" cy="27" r="5" fill="#A7F3D0" />
            <path d="M18 42C19 36 31 36 32 42" fill="#ECFDF5" />
            <path d="M32 42C33 36 45 36 46 42" fill="#A7F3D0" />
          </svg>
        );

      case 'anvil-check':
        // Amber Octagon Forge Badge (Task Finisher)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-task" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <polygon points="21,6 43,6 58,21 58,43 43,58 21,58 6,43 6,21" fill="url(#emb-task)" stroke="#FDE68A" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M20 33L28 41L45 23" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      case 'rocket-banner':
        // Crimson-Navy Pioneer Crest (Project Pioneer)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-pioneer" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#081632" />
              </linearGradient>
            </defs>
            <rect x="8" y="8" width="48" height="48" rx="14" fill="url(#emb-pioneer)" stroke="#60A5FA" strokeWidth="2.5" />
            <path d="M32 14C39 20 41 30 39 39H25C23 30 25 20 32 14Z" fill="#F8FAFC" />
            <circle cx="32" cy="27" r="3.5" fill="#2563EB" />
            <path d="M25 34L18 40L25 40Z" fill="#F59E0B" />
            <path d="M39 34L46 40L39 40Z" fill="#F59E0B" />
            <path d="M28 41L32 50L36 41Z" fill="#FBBF24" />
          </svg>
        );

      case 'portfolio-gem':
        // Rose-Gold Faceted Diamond (Showcase Builder)
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id="emb-gem" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="100%" stopColor="#BE123C" />
              </linearGradient>
            </defs>
            <polygon points="18,12 46,12 58,26 32,54 6,26" fill="url(#emb-gem)" stroke="#FECDD3" strokeWidth="2.5" strokeLinejoin="round" />
            <polyline points="6,26 58,26" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
            <polyline points="18,12 24,26 32,54 40,26 46,12" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
          </svg>
        );

      case 'platinum-lion':
      default:
        // Apex Co Hub Platinum Skill Mastery Crest
        return (
          <div className="relative w-full h-full flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
              <defs>
                <linearGradient id="emb-plat" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#081632" />
                </linearGradient>
              </defs>
              <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="url(#emb-plat)" stroke="#93C5FD" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M23 13L26 7L30 11L32 5L34 11L38 7L41 13Z" fill="#FCD34D" />
            </svg>
            <img
              src="/lion-watermark.png"
              alt=""
              style={{ width: Math.round(size * 0.52), filter: 'brightness(0) invert(1)' }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none"
            />
          </div>
        );
    }
  };

  return (
    <div
      className={`relative shrink-0 select-none ${filterClass}`}
      style={{ width: size, height: size }}
    >
      {renderSvg()}
    </div>
  );
}
