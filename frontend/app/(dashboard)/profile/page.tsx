'use client';

import { useEffect, useState } from 'react';
import ProfileDashboard from '@/components/profile/ProfileDashboard';
import EmptyState from '@/components/EmptyState';
import { useAuthStore } from '@/lib/authStore';

export default function MyProfilePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    let resolvedId = user?.id;
    if (!resolvedId && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          resolvedId = payload.userId || payload.id;
        } catch {
          // ignore malformed token
        }
      }
      if (!resolvedId) {
        resolvedId = localStorage.getItem('userId') || undefined;
      }
    }
    if (resolvedId) {
      setUserId(resolvedId);
      localStorage.setItem('userId', resolvedId);
    }
    setLoading(false);
  }, [user?.id]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 text-sm">Loading profile...</div>;
  }

  if (!userId) {
    return <EmptyState message="Please log in to view your profile" />;
  }

  return <ProfileDashboard userId={userId} mode="profile" defaultTab="overview" />;
}
