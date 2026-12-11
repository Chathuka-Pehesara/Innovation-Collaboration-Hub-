/**
 * @file        settings/page.tsx
 * @owner       IT Team
 * @description User profile settings dashboard
 * @path        frontend/app/(dashboard)/settings/page.tsx
 */

'use client';

import { useEffect, useState } from 'react';
import ProfileDashboard from '@/components/profile/ProfileDashboard';
import EmptyState from '@/components/EmptyState';
import { useAuthStore } from '@/lib/authStore';

export default function SettingsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, token: storeToken } = useAuthStore();

  useEffect(() => {
    let resolvedId: string | undefined;
    const activeToken = storeToken || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (activeToken) {
      try {
        const payload = JSON.parse(atob(activeToken.split('.')[1]));
        resolvedId = payload.userId || payload.id;
      } catch {
        // ignore malformed token
      }
    }
    if (!resolvedId) {
      resolvedId = user?.id || (typeof window !== 'undefined' ? localStorage.getItem('userId') || undefined : undefined);
    }
    if (resolvedId) {
      setUserId(resolvedId);
      if (typeof window !== 'undefined') {
        localStorage.setItem('userId', resolvedId);
      }
    }
    setLoading(false);
  }, [user?.id, storeToken]);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading settings...</div>;

  if (!userId) {
    return (
      <EmptyState message="Please log in to access your profile settings" />
    );
  }

  return <ProfileDashboard userId={userId} mode="settings" defaultTab="edit" />;
}
