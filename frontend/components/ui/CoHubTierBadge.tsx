'use client';

import React from 'react';

export type SkillTierKey = 'novice' | 'bronze' | 'silver' | 'gold' | 'platinum';

interface CoHubTierBadgeProps {
  tier: SkillTierKey;
  size?: number;
  className?: string;
}

const TIER_CONFIG: Record<
  SkillTierKey,
  {
    shieldTop: string;
    shieldBottom: string;
    rimLight: string;
    rimDark: string;
    wingFill: string;
    wingStroke: string;
    crownFill: string;
    hasWings: boolean;
    hasCrown: boolean;
    hasHalo: boolean;
    logoFilter: string;
  }
> = {
  novice: {
    shieldTop: '#475569',
    shieldBottom: '#1E293B',
    rimLight: '#CBD5E1',
    rimDark: '#64748B',
    wingFill: '#94A3B8',
    wingStroke: '#64748B',
    crownFill: '#94A3B8',
    hasWings: false,
    hasCrown: false,
    hasHalo: false,
    logoFilter: 'brightness(0) invert(1) opacity(0.92)',
  },
  bronze: {
    shieldTop: '#D97706',
    shieldBottom: '#7C2D12',
    rimLight: '#FDBA74',
    rimDark: '#9A3412',
    wingFill: '#EA580C',
    wingStroke: '#9A3412',
    crownFill: '#FDBA74',
    hasWings: false,
    hasCrown: false,
    hasHalo: true,
    logoFilter: 'brightness(0) invert(1)',
  },
  silver: {
    shieldTop: '#94A3B8',
    shieldBottom: '#334155',
    rimLight: '#F1F5F9',
    rimDark: '#475569',
    wingFill: '#CBD5E1',
    wingStroke: '#64748B',
    crownFill: '#E2E8F0',
    hasWings: true,
    hasCrown: false,
    hasHalo: false,
    logoFilter: 'brightness(0) invert(1)',
  },
  gold: {
    shieldTop: '#FBBF24',
    shieldBottom: '#92400E',
    rimLight: '#FEF3C7',
    rimDark: '#B45309',
    wingFill: '#F59E0B',
    wingStroke: '#B45309',
    crownFill: '#F59E0B',
    hasWings: true,
    hasCrown: true,
    hasHalo: false,
    logoFilter: 'brightness(0) invert(1)',
  },
  platinum: {
    shieldTop: '#2563EB',
    shieldBottom: '#081632',
    rimLight: '#93C5FD',
    rimDark: '#1E40AF',
    wingFill: '#60A5FA',
    wingStroke: '#93C5FD',
    crownFill: '#FCD34D',
    hasWings: true,
    hasCrown: true,
    hasHalo: true,
    logoFilter: 'brightness(0) invert(1) drop-shadow(0 0 6px rgba(147,197,253,0.85))',
  },
};

/**
 * Custom Co Hub Lion-Crest Skill Tier Emblem with integrated heraldic wings & crown.
 */
export default function CoHubTierBadge({
  tier,
  size = 64,
  className = '',
}: CoHubTierBadgeProps) {
  const cfg = TIER_CONFIG[tier];
  const gradId = `shield-${tier}`;
  const rimId = `rim-${tier}`;
  const wingId = `wing-${tier}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size + 24, height: size + 6 }}
    >
      <svg
        viewBox="0 0 96 76"
        className="w-full h-full drop-shadow-sm overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cfg.shieldTop} />
            <stop offset="100%" stopColor={cfg.shieldBottom} />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={cfg.rimLight} />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.8" />
            <stop offset="100%" stopColor={cfg.rimDark} />
          </linearGradient>
          <linearGradient id={wingId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={cfg.rimLight} />
            <stop offset="100%" stopColor={cfg.wingFill} />
          </linearGradient>
        </defs>

        {/* Integrated Solid Wing Blades (Silver, Gold, Platinum) */}
        {cfg.hasWings && (
          <g>
            {/* Left Wing */}
            <path
              d="M27 30 L8 22 L15 32 L6 34 L16 42 L11 47 L28 48 Z"
              fill={`url(#${wingId})`}
              stroke={cfg.wingStroke}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Right Wing */}
            <path
              d="M69 30 L88 22 L81 32 L90 34 L80 42 L85 47 L68 48 Z"
              fill={`url(#${wingId})`}
              stroke={cfg.wingStroke}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Outer Diamond Halo (Bronze & Platinum) */}
        {cfg.hasHalo && (
          <polygon
            points="48,11 75,38 48,65 21,38"
            fill="none"
            stroke={cfg.rimLight}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
        )}

        {/* Integrated Top Crown (Gold & Platinum) */}
        {cfg.hasCrown && (
          <path
            d="M36 17 L39 7 L44.5 13 L48 5 L51.5 13 L57 7 L60 17 Z"
            fill={cfg.crownFill}
            stroke={cfg.rimDark}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        )}

        {/* Main Faceted Hexagonal Shield */}
        <polygon
          points="48,14 70,26 70,50 48,64 26,50 26,26"
          fill={`url(#${gradId})`}
          stroke={`url(#${rimId})`}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Inner Bevel Line */}
        <polygon
          points="48,18.5 66,28.5 66,47.5 48,59 30,47.5 30,28.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>

      {/* Centered Co Hub Lion Emblem */}
      <img
        src="/lion-watermark.png"
        alt={`${tier} crest`}
        style={{
          width: Math.round(size * 0.42),
          height: 'auto',
          filter: cfg.logoFilter,
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none"
      />
    </div>
  );
}
