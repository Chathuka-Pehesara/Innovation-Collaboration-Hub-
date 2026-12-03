'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Star, Shield, Medal, Trophy } from 'lucide-react';
import { getProfileBadges } from '@/lib/api/profileApi';

interface Badge {
  id: string;
  name: string;
  description: string;
  tier: string;
  icon: string;
  awardedAt: string;
}

interface ProfileBadgesProps {
  userId: string;
}

export default function ProfileBadges({ userId }: ProfileBadgesProps) {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const data = await getProfileBadges(userId);
        setBadges(data);
      } catch (err) {
        console.error('Failed to fetch badges', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
  }, [userId]);

  const getTierConfig = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'platinum':
        return {
          pill: 'bg-blue-400/20 text-blue-200 border-blue-300/30',
          iconWrap: 'bg-blue-400/20 text-blue-200',
          Icon: Trophy,
        };
      case 'gold':
        return {
          pill: 'bg-amber-400/20 text-amber-300 border-amber-300/30',
          iconWrap: 'bg-amber-400/20 text-amber-300',
          Icon: Star,
        };
      case 'silver':
        return {
          pill: 'bg-slate-300/20 text-slate-200 border-slate-300/30',
          iconWrap: 'bg-slate-300/20 text-slate-200',
          Icon: Shield,
        };
      case 'bronze':
      default:
        return {
          pill: 'bg-white/15 text-blue-100 border-white/20',
          iconWrap: 'bg-white/15 text-amber-300',
          Icon: Medal,
        };
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse h-36 bg-white rounded-3xl border border-slate-200/80 w-full" />
    );
  }

  if (badges.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 text-center shadow-xs space-y-2">
        <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
          <Award className="w-5 h-5" />
        </div>
        <p className="text-slate-500 text-xs font-medium">
          No badges earned yet. Take skill assessments to earn them.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-6 text-white shadow-md space-y-4">
      <img
        src="/lion-watermark.png"
        alt=""
        aria-hidden="true"
        className="absolute -right-4 -bottom-4 w-36 h-auto opacity-[0.1] pointer-events-none select-none"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/15">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
            <Trophy className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base !text-white font-display">Achievements</h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-blue-100">
          {badges.length} Earned
        </span>
      </div>

      {/* Horizontal Achievement Rows */}
      <div className="relative z-10 space-y-2.5">
        {badges.map((badge, idx) => {
          const config = getTierConfig(badge.tier);
          const Icon = config.Icon;

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.iconWrap}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs !text-white truncate">{badge.name}</h4>
                  {badge.description && (
                    <p className="text-[11px] text-blue-100/75 truncate mt-0.5">
                      {badge.description}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider shrink-0 ${config.pill}`}
              >
                {badge.tier}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
