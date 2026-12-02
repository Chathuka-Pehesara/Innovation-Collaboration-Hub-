/**
 * @file        AvailabilitySettings.tsx
 * @owner       IT Team
 * @description Availability settings - set weekly availability and available hours
 * @depends     React, profileApi
 */

'use client';

import React, { useState, useEffect } from 'react';
import { updateAvailability } from '@/lib/api/profileApi';
import Toast from '@/components/Toast';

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
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <h2 className="text-xl font-bold text-[#0B1F44] mb-6 font-display">Availability Settings</h2>

      <div className="space-y-6">
        {/* Available Hours Section */}
        <div>
          <label className="block text-sm font-semibold text-[#0B1F44] mb-1.5">
            Weekly Available Hours
          </label>
          <p className="text-xs text-slate-500 mb-3">
            How many hours per week are you available for collaboration?
          </p>

          {/* Quick Select Buttons */}
          <div className="flex flex-wrap gap-2 mb-4">
            {[0, 5, 10, 15, 20, 30, 40].map((hours) => (
              <button
                key={hours}
                type="button"
                onClick={() => handleQuickSelect(hours)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                  availableHours === hours
                    ? 'bg-[#0B1F44] text-white shadow-sm'
                    : 'bg-slate-100 text-[#0B1F44] border border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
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
              onChange={(e) => setAvailableHours(Math.max(0, Math.min(168, parseInt(e.target.value) || 0)))}
              className="flex-1 glass-input px-4 py-3 text-sm"
            />
            <span className="text-slate-500 font-semibold text-xs">hours/week</span>
          </div>

          <p className="text-xs text-slate-500 mt-2">
            Maximum: 168 hours (full week). Set to 0 if not currently available.
          </p>
        </div>

        {/* Available Days Section */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-semibold text-[#0B1F44]">
              Available Days
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={selectAllDays}
                className="text-xs text-[#2563EB] font-semibold hover:text-[#0B1F44] transition-colors cursor-pointer"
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

          <p className="text-xs text-slate-500 mb-3">
            Which days of the week are you typically available?
          </p>

          {/* Day Selection Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`py-2.5 px-3 rounded-full font-semibold transition-all duration-200 text-xs cursor-pointer hover:-translate-y-0.5 ${
                  selectedDays.includes(day)
                    ? 'bg-[#0B1F44] text-white shadow-sm'
                    : 'bg-slate-100 text-[#0B1F44] border border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
                }`}
              >
                {day.substring(0, 3)}
              </button>
            ))}
          </div>

          {/* Full Day Names Display */}
          {selectedDays.length > 0 && (
            <div className="mt-4 p-3.5 bg-[#EFF6FF]/70 border border-blue-200/70 rounded-2xl">
              <p className="text-xs text-[#0B1F44] font-medium">
                <span className="font-bold">Available:</span> {selectedDays.join(', ')}
              </p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="p-4 bg-[#F8FAFC] border border-slate-200/80 rounded-2xl">
          <p className="text-xs text-slate-600 font-medium">
            <strong className="font-bold text-[#0B1F44]">Summary:</strong> You&apos;re available{' '}
            <span className="font-bold text-[#2563EB]">{availableHours > 0 ? `${availableHours} hours per week` : 'for limited collaboration'}</span>{' '}
            {selectedDays.length > 0
              ? `on ${selectedDays.length === 7 ? 'any day' : selectedDays.length + ' days'}`
              : 'with no specific days selected'}
            .
          </p>
        </div>

        {/* Save Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3 btn-primary text-sm disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {isLoading ? 'Saving...' : 'Save Availability'}
          </button>
        </div>
      </div>
    </div>
  );
}
