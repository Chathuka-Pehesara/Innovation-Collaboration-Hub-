/**
 * @file        AvailabilitySettings.tsx
 * @owner       IT Team
 * @description Availability settings - set weekly availability and available hours
 * @depends     React, profileApi
 */

'use client';

import React, { useState } from 'react';
import { updateAvailability } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';
import { Clock, Calendar, CheckCircle2, Loader2 } from 'lucide-react';

interface AvailabilitySettingsProps {
  userId: string;
  initialHours?: number;
  initialDays?: string[];
  onSuccess?: (hours: number, days: string[]) => void;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function AvailabilitySettings({
  userId,
  initialHours = 0,
  initialDays = [],
  onSuccess,
}: AvailabilitySettingsProps) {
  const [availableHours, setAvailableHours] = useState(initialHours);
  const [selectedDays, setSelectedDays] = useState<string[]>(initialDays);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    if (availableHours < 0 || availableHours > 168) {
      setToast({ message: 'Available hours must be between 0 and 168', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateAvailability(userId, {
        availableHours,
        availableDays: selectedDays,
      });
      setToast({ message: 'Availability updated successfully', type: 'success' });
      onSuccess?.(result.availableHours, result.availableDays);
    } catch (error) {
      setToast({ message: 'Failed to update availability', type: 'error' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSelect = (hours: number) => {
    setAvailableHours(hours);
  };

  const selectAllDays = () => {
    setSelectedDays(DAYS_OF_WEEK);
  };
  const clearAllDays = () => {
    setSelectedDays([]);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Calendar size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0B1F44] font-display">
              Availability Settings
            </h2>
            <p className="text-xs text-slate-500">
              Set your weekly collaboration hours and preferred active days.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-bold">
          <Clock size={12} />
          {availableHours > 0 ? `${availableHours}h / week` : 'Flexible'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Hours + Days Controls */}
        <div className="lg:col-span-8 space-y-6">
          {/* Available Hours Section */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#0B1F44]">
                Weekly Available Hours
              </label>
              <p className="text-xs text-slate-500 mt-0.5">
                How many hours per week are you available for collaboration?
              </p>
            </div>

            {/* Quick Select Buttons */}
            <div className="flex flex-wrap gap-2">
              {[0, 5, 10, 15, 20, 30, 40].map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() => handleQuickSelect(hours)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                    availableHours === hours
                      ? 'bg-[#0B1F44] text-white border-[#0B1F44] shadow-sm'
                      : 'bg-white text-[#0B1F44] border-[#CBD5E1] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                  }`}
                >
                  {hours}h
                </button>
              ))}
            </div>

            {/* Manual Input */}
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0"
                max="168"
                value={availableHours}
                onChange={(e) =>
                  setAvailableHours(Math.max(0, Math.min(168, parseInt(e.target.value) || 0)))
                }
                className="flex-1 glass-input px-4 py-3 text-sm"
              />
              <span className="text-slate-500 font-semibold text-xs shrink-0">hours / week</span>
            </div>

            <p className="text-[11px] text-slate-500">
              Maximum: 168 hours (full week). Set to 0 if not currently available.
            </p>
          </div>

          {/* Available Days Section */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-bold text-[#0B1F44]">
                  Available Days
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Which days of the week are you typically available?
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={selectAllDays}
                  className="text-xs text-[#2563EB] font-bold hover:text-[#0B1F44] transition-colors cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={clearAllDays}
                  className="text-xs text-slate-500 font-semibold hover:text-[#0B1F44] transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Day Selection Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DAYS_OF_WEEK.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`py-2.5 px-3 rounded-xl font-bold transition-all duration-200 text-xs cursor-pointer border ${
                      active
                        ? 'bg-[#0B1F44] text-white border-[#0B1F44] shadow-sm'
                        : 'bg-white text-[#0B1F44] border-[#CBD5E1] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                    }`}
                  >
                    {day.substring(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Dark-Navy Live Schedule Summary Card */}
        <div className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#081632] via-[#0F295C] to-[#17397D] p-6 text-white shadow-md space-y-5 relative overflow-hidden">
          <img
            src="/lion-watermark.png"
            alt=""
            aria-hidden="true"
            className="absolute -right-3 -bottom-3 w-32 h-auto opacity-[0.12] pointer-events-none select-none"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-amber-300" />
              <h3 className="text-base font-bold !text-white font-display">
                Schedule Summary
              </h3>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-2">
              <p className="text-xs text-blue-100/90 leading-relaxed">
                You&apos;re available{' '}
                <strong className="text-white">
                  {availableHours > 0
                    ? `${availableHours} hours per week`
                    : 'for limited collaboration'}
                </strong>{' '}
                {selectedDays.length > 0
                  ? `on ${selectedDays.length === 7 ? 'every day of the week' : `${selectedDays.length} selected days`}`
                  : 'with no specific days selected'}
                .
              </p>

              {selectedDays.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {selectedDays.map((d) => (
                    <span
                      key={d}
                      className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-blue-100"
                    >
                      {d.substring(0, 3)}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading}
              className="w-full py-3 px-5 rounded-full bg-white hover:bg-[#EFF6FF] text-[#0B1F44] font-bold text-xs shadow-sm transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              <span>{isLoading ? 'Saving...' : 'Save Availability'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
