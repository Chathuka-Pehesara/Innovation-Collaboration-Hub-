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
    const storedUserId = localStorage.getItem('userId') || user?.id;
    if (storedUserId) {
      setUserId(storedUserId);
    }
    setLoading(false);
  }, [user]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 text-sm">Loading profile...</div>;
  }

  if (!userId) {
    return <EmptyState message="Please log in to view your profile" />;
  }

  return <ProfileDashboard userId={userId} mode="profile" defaultTab="overview" />;
}
