'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
}

const TOAST_STYLES: Record<
  ToastType,
  {
    title: string;
    border: string;
    bar: string;
    iconBg: string;
    iconColor: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    title: 'Success',
    border: 'border-emerald-200/90',
    bar: 'bg-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  error: {
    title: 'Error',
    border: 'border-rose-200/90',
    bar: 'bg-rose-500',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    Icon: AlertCircle,
  },
  warning: {
    title: 'Warning',
    border: 'border-amber-200/90',
    bar: 'bg-amber-500',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    Icon: AlertTriangle,
  },
  info: {
    title: 'Notice',
    border: 'border-blue-200/90',
    bar: 'bg-[#2563EB]',
    iconBg: 'bg-[#EFF6FF]',
    iconColor: 'text-[#2563EB]',
    Icon: Info,
  },
};

export default function Toast({
  message,
  type = 'success',
  onClose,
  duration = 3500,
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 250);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onClose, 200);
  };

  const style = TOAST_STYLES[type] || TOAST_STYLES.info;
  const Icon = style.Icon;

  return (
    <div
      role="alert"
      className={`fixed bottom-5 right-4 sm:right-24 z-50 max-w-xs transition-all duration-300 ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-xl bg-white/95 backdrop-blur-xl border ${style.border} shadow-[0_10px_28px_-8px_rgba(8,22,50,0.2)] pl-3.5 pr-2.5 py-2.5 flex items-center gap-2.5`}
      >
        {/* Left Accent Strip */}
        <span className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`} />

        {/* Icon Badge */}
        <div
          className={`w-7 h-7 rounded-lg ${style.iconBg} ${style.iconColor} flex items-center justify-center shrink-0`}
        >
          <Icon size={15} strokeWidth={2.2} />
        </div>

        {/* Compact Message */}
        <p className="text-xs font-semibold text-[#0B1F44] leading-snug break-words">
          {message}
        </p>

        {/* Close Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close alert"
          className="p-1 rounded-md text-slate-400 hover:text-[#0B1F44] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
